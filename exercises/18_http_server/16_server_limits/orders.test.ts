import assert from "node:assert/strict";
import { once } from "node:events";
import { type AddressInfo, connect, type Socket } from "node:net";
import { type TestContext, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { type Limits, orderServer, type Save } from "./orders.ts";

const MINUTE = 60_000;
const PATIENT: Limits = { headersMs: MINUTE, requestMs: MINUTE, saveMs: MINUTE };
const HEADERS = "POST /orders HTTP/1.1\r\nHost: cakes.example\r\nContent-Length: 500\r\n\r\n";

async function open(t: TestContext, limits: Partial<Limits>, save: Save = async () => undefined): Promise<number> {
	const server = orderServer(save, { ...PATIENT, ...limits });
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	t.after(async () => {
		server.close();
		server.closeAllConnections();
		await once(server, "close");
	});
	return (server.address() as AddressInfo).port;
}

/** A client that speaks to the server byte by byte. */
async function dial(t: TestContext, port: number): Promise<Socket> {
	const client = connect(port, "127.0.0.1");
	t.after(() => client.destroy());
	client.on("error", () => undefined); // the server cuts these clients off
	client.resume();
	await once(client, "connect");
	return client;
}

/**
 * Whether the server lets go of the client within three seconds. The limits in these tests are a
 * second at most, and the server may be a second late. The third one is for a slow machine.
 */
async function cutOff(client: Socket): Promise<boolean> {
	const closed = new Promise<true>((resolve) => client.once("close", () => resolve(true)));
	return Promise.race([closed, sleep(3000, false as const, { ref: false })]);
}

const order = (port: number, cake: string): Promise<Response> =>
	fetch(`http://127.0.0.1:${port}/orders`, { method: "POST", body: cake, signal: AbortSignal.timeout(5000) });

test("an order is saved", async (t) => {
	const saved: string[] = [];
	const port = await open(t, {}, async (cake) => void saved.push(cake));
	assert.equal((await order(port, "lemon cake, Friday")).status, 201);
	assert.deepEqual(saved, ["lemon cake, Friday"]);
});

test("a client that never finishes its headers is cut off", async (t) => {
	const port = await open(t, { headersMs: 300 });
	const client = await dial(t, port);
	client.write("POST /orders HTTP/1.1\r\nHost: cak");
	assert.ok(await cutOff(client), "the headers may take 300 ms, and 3 seconds later the server still waits for them");
});

test("a client that stops in the middle of the body is cut off", async (t) => {
	const saved: string[] = [];
	const port = await open(t, { headersMs: 1000, requestMs: 1000 }, async (cake) => void saved.push(cake));
	const client = await dial(t, port);
	client.write(`${HEADERS}lemon ca`);
	assert.ok(await cutOff(client), "the request may take 1 second, and 3 seconds later the server still waits for the body");
	assert.equal((await order(port, "nut cake")).status, 201, "the next client");
	assert.deepEqual(saved, ["nut cake"], "the first client was cut off after half an order: what was saved");
});

test("sending a letter now and then does not help", async (t) => {
	const saved: string[] = [];
	const port = await open(t, { headersMs: 1000, requestMs: 1000 }, async (cake) => void saved.push(cake));
	const client = await dial(t, port);
	client.write(HEADERS);
	const letters = setInterval(() => client.write("a"), 50);
	t.after(() => clearInterval(letters));
	assert.ok(
		await cutOff(client),
		"the request may take 1 second. The client sends a letter every 50 ms, and after 3 seconds it is still connected",
	);
	assert.equal((await order(port, "nut cake")).status, 201, "the next client");
	assert.deepEqual(saved, ["nut cake"], "the first client was cut off in the middle of its order: what was saved");
});

test("a save that hangs is stopped, and the client hears of it", async (t) => {
	const stopped = Promise.withResolvers<string>();
	const port = await open(t, { saveMs: 200 }, async (_cake, signal) => {
		await once(signal, "abort");
		stopped.resolve("stopped");
		throw signal.reason;
	});
	const answer = await order(port, "lemon cake").then(
		(res) => res.status,
		() => "no answer for 5 seconds",
	);
	assert.equal(answer, 503, "a save may take 200 ms, and this one hangs");
	assert.equal(
		await Promise.race([stopped.promise, sleep(3000, "still running", { ref: false })]),
		"stopped",
		"the client has its answer, and the save",
	);
});

/** Refuses an order if its time was over before it began. */
const punctual: Save = async (_cake, signal) => signal.throwIfAborted();

test("each save has a time of its own", async (t) => {
	const port = await open(t, { saveMs: 200 }, punctual);
	assert.equal((await order(port, "lemon cake")).status, 201);
	await sleep(400);
	assert.equal((await order(port, "nut cake")).status, 201, "a save may take 200 ms, and this order came 400 ms after the first");
});

test("an order that arrives slowly does not use up the time of the save", async (t) => {
	const port = await open(t, { saveMs: 200 }, punctual);
	const client = await dial(t, port);
	client.write(HEADERS);
	await sleep(400);
	const answer = once(client, "data", { signal: AbortSignal.timeout(5000) });
	client.write("a".repeat(500));
	const [text] = await answer;
	assert.match(String(text), /^HTTP\/1.1 201 /, "a save may take 200 ms, and the order took 400 ms to arrive");
});

test("a save that fails is not a save that hangs", async (t) => {
	const port = await open(t, {}, async () => {
		throw new Error("the table is full");
	});
	assert.equal((await order(port, "lemon cake")).status, 500);
	assert.equal((await order(port, "nut cake")).status, 500, "the next client");
});

test("a slow save within its limit is not cut off", async (t) => {
	const port = await open(t, { headersMs: 1000, requestMs: 1000 }, async () => {
		await sleep(2500);
	});
	const answer = await order(port, "lemon cake").then(
		(res) => res.status,
		(err: unknown) => String(err),
	);
	assert.equal(answer, 201, "the request was there at once, and the save took 2.5 seconds of its minute");
});
