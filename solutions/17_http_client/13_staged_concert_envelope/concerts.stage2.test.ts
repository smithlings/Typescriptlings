import assert from "node:assert/strict";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import { fetchConcerts } from "./concerts.ts";

// Stage 2: not every evening goes well. The page wants to react to each trouble in its own way,
// so `error.code` is one of these five, and nothing else:
//  - "unreachable": no answer came, or it broke off in the middle, whatever its status is.
//  - "busy" and "not_found": the office sent an error with RATE_LIMITED or NOT_FOUND.
//  - "refused": it sent an error as in API.md with any other code, or a status from 400 on
//    without such an error.
//  - "damaged": as before, and for a text that is no JSON.
// The message has the text of the office, or the status if there is none.
//
// Whatever the office and the network do comes back in the envelope. Two things are still
// thrown: the reason of `signal` when it aborts, because the caller wanted that, and a mistake in
// the call. That is a `base` that is no address, or a page that is no whole number from 1. For
// such a page it is a RangeError, and nothing is sent.

type Envelope = { data?: unknown; error?: { code: string; message: string } | null; meta?: unknown };
const load = fetchConcerts as unknown as (base: string, page: number, signal?: AbortSignal) => Promise<Envelope>;

/** The ticket office on this machine. It gives every request the same answer. */
async function office(t: TestContext, reply: (res: ServerResponse) => void) {
	const asked: string[] = [];
	const server = createServer((req, res) => {
		asked.push(req.url ?? "");
		reply(res);
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.close();
		server.closeAllConnections();
	});
	return { base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, asked };
}

const send = (status: number, body: unknown) => (res: ServerResponse) =>
	res.writeHead(status, { "content-type": "application/json" }).end(typeof body === "string" ? body : JSON.stringify(body));
const failed = (code: string, message: string) => ({ error: { code, message } });

/** Compares what the page gets with the code and a part of the message. */
async function assertProblems(t: TestContext, cases: [status: number, body: unknown, code: string, says?: string][]): Promise<void> {
	for (const [status, body, code, says = ""] of cases) {
		const { base } = await office(t, send(status, body));
		const sent = `the office sent ${status} with ${JSON.stringify(body)}`;
		const { data, error, meta } = await load(base, 1).catch((err) => assert.fail(`${sent}, and this was thrown: ${err}`));
		assert.ok(error, `${sent}, and error is ${error}`);
		assert.equal(error.code, code, sent);
		assert.ok(error.message.includes(says), `${sent}, and the message is only ${JSON.stringify(error.message)}`);
		assert.deepEqual([data, meta], [null, null], sent);
	}
}

test("stage 2: an error of the office arrives with its text, whatever the status is", (t) =>
	assertProblems(t, [
		[429, failed("RATE_LIMITED", "Ask again in a minute"), "busy", "Ask again in a minute"],
		[200, failed("RATE_LIMITED", "Ask again in a minute"), "busy", "Ask again in a minute"],
		[404, failed("NOT_FOUND", "There are 6 pages"), "not_found", "There are 6 pages"],
		[200, failed("NOT_FOUND", "There are 6 pages"), "not_found", "There are 6 pages"],
		[403, failed("CONTRACT_ENDED", "Please call us"), "refused", "Please call us"],
		[200, failed("CONTRACT_ENDED", "Please call us"), "refused", "Please call us"],
	]));

test("stage 2: a bad status without such an error is refused, with the status", (t) =>
	assertProblems(t, [
		[503, "<html><h1>Back at noon</h1></html>", "refused", "503"],
		[502, "", "refused", "502"],
		[400, "", "refused", "400"],
		[429, "", "refused", "429"],
		[404, "<html><h1>Nothing here</h1></html>", "refused", "404"],
		[404, {}, "refused", "404"],
		[429, { error: { code: "RATE_LIMITED" } }, "refused", "429"],
		[500, { error: "down" }, "refused", "500"],
		[500, { concerts: [], next_page: null }, "refused", "500"],
	]));

test("stage 2: an answer with status 200 that says nothing useful is damaged", (t) =>
	assertProblems(t, [
		[200, "<html><h1>Welcome</h1></html>", "damaged"],
		[200, "", "damaged"],
		[200, "null", "damaged"],
		[200, { error: "down" }, "damaged"],
		[200, { error: { code: "RATE_LIMITED" } }, "damaged"],
		[200, { error: { message: "Ask again in a minute" } }, "damaged"],
	]));

test("stage 2: without a whole answer the office is unreachable", async (t) => {
	for (const status of [200, 503]) {
		const { base } = await office(t, (res) => {
			res.writeHead(status, { "content-length": "5000" }).write('{"concerts":[', () => res.destroy());
		});
		const half = await load(base, 1).catch((err) => assert.fail(`the answer broke off, and this was thrown: ${err}`));
		assert.equal(half.error?.code, "unreachable", `the answer with status ${status} broke off in the middle`);
	}

	const closed = createServer();
	await new Promise<void>((resolve) => closed.listen(0, "127.0.0.1", resolve));
	const { port } = closed.address() as AddressInfo;
	await new Promise((resolve) => closed.close(resolve));
	const { data, error, meta } = await load(`http://127.0.0.1:${port}`, 1).catch((err) =>
		assert.fail(`nobody listens at this address, and this was thrown: ${err}`),
	);
	assert.deepEqual([data, error?.code, meta], [null, "unreachable", null]);
});

test("stage 2: a mistake in the call is thrown", async (t) => {
	const { base, asked } = await office(t, send(200, { concerts: [], next_page: null }));
	for (const page of [0, -1, 1.5, Number.NaN]) {
		await assert.rejects(async () => load(base, page), RangeError, `page ${page} is a mistake in our own code`);
	}
	assert.deepEqual(asked, [], "these pages cannot exist, and the office was asked for them");
	await assert.rejects(async () => load("tickets", 1), TypeError, '"tickets" is no address, and no evening will make it one');
});

test("stage 2: a signal that aborts throws its reason", { timeout: 10_000 }, async (t) => {
	const { fetch } = globalThis;
	for (const status of [undefined, 200, 503]) {
		// Without a status the office keeps silent. With one it sends the status and half a body.
		const waiting = Promise.withResolvers<void>();
		const { base } = await office(t, (res) => {
			if (status === undefined) waiting.resolve();
			else res.writeHead(status).write('{"concerts":[');
		});
		t.mock.method(globalThis, "fetch", async (...args: Parameters<typeof fetch>) => {
			const res = await fetch(...args);
			waiting.resolve();
			return res;
		});
		const stop = new AbortController();
		const reason = new Error("the visitor has left");
		const outcome = load(base, 1, stop.signal).catch((err: unknown) => err);
		await waiting.promise;
		for (let i = 0; i < 20; i++) await new Promise((resolve) => setImmediate(resolve));
		stop.abort(reason);
		const sent = status === undefined ? "nothing" : `status ${status} and half a body`;
		assert.equal(await outcome, reason, `the office had sent ${sent}, and then the caller gave up`);
	}
});

const head = `import { fetchConcerts } from "./concerts.ts";
const { error } = await fetchConcerts("https://tickets.example", 1);
`;

test("stage 2: a caller can go through all codes, and the compiler knows them", () =>
	assertCallers(import.meta.dirname, [
		{
			accepts: `${head}export function advice(): string {
	switch (error?.code) {
		case undefined:
			return "";
		case "unreachable":
		case "busy":
			return "Please try again later";
		case "not_found":
			return "This page does not exist";
		case "refused":
		case "damaged":
			return "We are looking into it";
	}
}`,
			why: "These are all five codes, so there is no way out of this switch without a text.",
		},
		{ refuses: `${head}export const later = error?.code === "bussy";`, at: '"bussy"', why: "This is a typing mistake." },
	]));
