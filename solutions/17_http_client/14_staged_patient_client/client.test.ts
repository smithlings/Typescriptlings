import assert from "node:assert/strict";
import { test } from "node:test";
import { ask, type Reply, Shelter } from "../_kit/shelter.ts";
import { PatientClient } from "./client.ts";

const LOST = new TypeError("fetch failed");

/** Sends one request to a shelter that gives these replies. */
async function trial(request: Request, ...replies: Reply[]) {
	const shelter = new Shelter(replies);
	const { ended } = await shelter.clock.run(new PatientClient(shelter.send, shelter.clock).fetch(request));
	return { ended, times: shelter.times, seen: shelter.seen };
}

test("a failure that passes is not seen by the caller", async () => {
	const { ended, times } = await trial(ask("GET"), 503, LOST, 200);
	assert.equal(ended, "200 answer 3", "the replies were 503, no answer, 200");
	assert.deepEqual(times, [0, 500, 1500], "when the requests came, in ms");
});

test("after four tries the caller gets what the last one brought", async () => {
	const { ended, times } = await trial(ask("GET"), 503);
	assert.equal(ended, "503 answer 4", "every reply is 503");
	assert.deepEqual(times, [0, 500, 1500, 3500], "when the requests came, in ms");
	const lost = await trial(ask("GET"), 503, 503, 503, new TypeError("the fourth"));
	assert.equal(lost.ended, "TypeError: the fourth");
});

test("two calls at once have four tries each", async () => {
	const shelter = new Shelter([503]);
	const client = new PatientClient(shelter.send, shelter.clock);
	const both = Promise.all([client.fetch(ask("GET")), client.fetch(ask("GET"))]);
	await shelter.clock.run(both.then(([first]) => first));
	assert.equal(shelter.seen.length, 8, "one client, two calls, and every reply is 503: requests");
});

test("only an answer that may change is worth another try", async () => {
	for (const status of [429, 502, 503, 504])
		assert.equal((await trial(ask("GET"), status, 200)).ended, "200 answer 2", `${status}, then 200`);
	for (const status of [204, 304, 400, 401, 404, 409, 500]) {
		const reply = await trial(ask("GET"), status, 200);
		assert.equal(reply.seen.length, 1, `requests after an answer with ${status}`);
	}
});

test("a gift is not given twice", async () => {
	for (const method of ["POST", "PATCH"]) {
		for (const [reply, ended] of [
			[503, "503 answer 1"],
			[LOST, "TypeError: fetch failed"],
		] as const) {
			const gift = await trial(ask(method), reply, 200);
			assert.equal(gift.seen.length, 1, `${method} may have done its work before it failed, and it was sent ${gift.seen.length} times`);
			assert.equal(gift.ended, ended);
		}
	}
});

test("a request that may arrive twice is sent again", async () => {
	for (const method of ["HEAD", "OPTIONS", "PUT", "DELETE"]) {
		assert.equal((await trial(ask(method), LOST, 200)).seen.length, 2, `requests with ${method}, when the first got no answer`);
	}
	const headers = { "idempotency-key": "gift-81" };
	const gift = await trial(ask("POST", { body: "20 euros", headers }), LOST, 200);
	assert.equal(gift.ended, "200 answer 2", "the server knows this gift by its key");
	assert.deepEqual(
		gift.seen.map((request) => request.headers.get("idempotency-key")),
		["gift-81", "gift-81"],
	);
});

test("every try carries the whole request", async () => {
	const { seen } = await trial(ask("PUT", { body: "Rex, Friday at three", headers: { "x-visitor": "Ines" } }), 503, LOST, 200);
	assert.deepEqual(
		seen.map(({ method, body, headers }) => [method, body, headers.get("x-visitor")]),
		Array(3).fill(["PUT", "Rex, Friday at three", "Ines"]),
	);
});

test("an answer that the caller does not get is read or cancelled", async () => {
	const shelter = new Shelter([503, 429, 200]);
	const { ended } = await shelter.clock.run(new PatientClient(shelter.send, shelter.clock).fetch(ask("GET")));
	assert.equal(ended, "200 answer 3");
	assert.deepEqual([...shelter.open], [], "the numbers of the answers whose body was neither read nor cancelled");
});

test("a caller who has left gets no other try", async () => {
	const shelter = new Shelter(["hangs"]);
	const page = new AbortController();
	const work = new PatientClient(shelter.send, shelter.clock).fetch(ask("GET", { signal: page.signal }));
	shelter.clock.sleep(100).then(() => page.abort(new Error("the page was closed")));
	const { ended } = await shelter.clock.run(work);
	assert.equal(ended, "Error: the page was closed");
	assert.equal(shelter.seen.length, 1, "requests, although the caller left during the first");
});
