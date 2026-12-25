import assert from "node:assert/strict";
import { getEventListeners } from "node:events";
import { test } from "node:test";
import { type Send, TideClient } from "./client.ts";

const answers: Send = async () => ({ ok: true, status: 200, json: async () => ({ high: "14:20" }) });
const refuses: Send = async () => ({ ok: false, status: 503, json: async () => ({}) });
const breaks: Send = async () => Promise.reject(new Error("no network"));
/** Never answers, and rejects when its signal aborts, as fetch does. */
const hangs: Send = (_url, { signal }) => new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason)));

/** Answers at once, and its body hangs until the signal aborts, as with fetch. */
const slowBody: Send = async (_url, { signal }) => ({
	ok: true,
	status: 200,
	json: () => new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason))),
});
const noJson: Send = async () => ({ ok: true, status: 200, json: async () => JSON.parse("<html>") });

const soon = () => new Promise<void>((resolve) => setImmediate(resolve));
const outcome = (call: Promise<unknown>) =>
	Promise.race([
		call.then(
			() => "answered",
			(err) => err,
		),
		soon()
			.then(soon)
			.then(() => "still open"),
	]);

const listeners = (signal: AbortSignal): number => getEventListeners(signal, "abort").length;

test("a call gives back the answer, and a failed one rejects", async () => {
	const urls: string[] = [];
	const client = new TideClient("https://tides.example", (url, options) => {
		urls.push(url);
		return answers(url, options);
	});
	assert.deepEqual(await client.get("/pier", new AbortController().signal), { high: "14:20" });
	assert.deepEqual(await client.get("/dock"), { high: "14:20" });
	assert.deepEqual(urls, ["https://tides.example/pier", "https://tides.example/dock"]);
	await assert.rejects(new TideClient("", refuses).get("/pier"), /503/);
	await assert.rejects(new TideClient("", breaks).get("/pier"), /no network/);
});

test("a day of calls leaves the caller's signal as it was", async () => {
	const display = new AbortController();
	const kinds: [string, Send][] = [
		["answered", answers],
		["refused", refuses],
		["broken", breaks],
		["unreadable", noJson],
	];
	for (const [kind, send] of kinds) {
		const client = new TideClient("", send);
		for (let i = 0; i < 5; i++) await client.get("/pier", display.signal).catch(() => {});
		assert.equal(listeners(display.signal), 0, `after 5 ${kind} calls the signal of the display is not as it was`);
	}
});

test("a call that close() stopped leaves nothing behind either", async () => {
	const display = new AbortController();
	const client = new TideClient("", hangs);
	const calls = [client.get("/pier", display.signal), client.get("/dock")];
	const over = Promise.allSettled(calls);
	client.close();
	assert.deepEqual(
		(await over).map((call) => call.status),
		["rejected", "rejected"],
	);
	assert.equal(listeners(display.signal), 0);
});

test("switching the display off stops the open calls", async () => {
	const display = new AbortController();
	const client = new TideClient("", hangs);
	const over = Promise.allSettled([client.get("/pier", display.signal), client.get("/dock", display.signal)]);
	const reason = new Error("switched off");
	display.abort(reason);
	assert.deepEqual(await over, [
		{ status: "rejected", reason },
		{ status: "rejected", reason },
	]);
});

test("a call whose body is still on its way can be stopped as well", async () => {
	const display = new AbortController();
	const client = new TideClient("", slowBody);
	const reason = new Error("switched off");
	const first = client.get("/pier", display.signal);
	const second = client.get("/dock");
	for (const call of [first, second]) call.catch(() => {});
	await soon();
	display.abort(reason);
	assert.equal(await outcome(first), reason);
	client.close();
	assert.ok((await outcome(second)) instanceof Error, "close() left a call open whose body was on its way");
});

test("a call after the display was switched off sends nothing", async () => {
	let sent = 0;
	const client = new TideClient("", (url, options) => {
		sent++;
		return answers(url, options);
	});
	const reason = new Error("switched off");
	await assert.rejects(client.get("/pier", AbortSignal.abort(reason)), (err) => err === reason);
	assert.equal(sent, 0);
});
