import assert from "node:assert/strict";
import { test } from "node:test";
import { ask, Shelter } from "../_kit/shelter.ts";
import { PatientClient } from "./client.ts";

// Stage 2: the server of the shelter knows better than we do when it has time again. With 429 or
// 503 it can send the header `Retry-After`. That is a number of seconds, "10", or a moment,
// "Mon, 02 Mar 2026 08:00:15 GMT".
//
// `PatientClient` does not come back earlier than that. If our own wait is longer, it still
// counts, and so it does for a text that is neither of the two.
//
// The waits can be long now, so a caller who leaves during one gets the reason of the signal
// at once, and there is no other request.

const saying = (text: string, status = 503) => ({ status, headers: { "retry-after": text } });

async function comesBackAfter(text: string, status?: number): Promise<number | undefined> {
	const shelter = new Shelter([saying(text, status), 200]);
	await shelter.clock.run(new PatientClient(shelter.send, shelter.clock).fetch(ask("GET")));
	return shelter.times[1];
}

test("stage 2: the server names a number of seconds", async () => {
	assert.equal(await comesBackAfter("10"), 10_000, "Retry-After: 10, and the second request came after so many ms");
	assert.equal(await comesBackAfter("3", 429), 3000, "429 with Retry-After: 3");
});

test("stage 2: the server names a moment", async () => {
	const text = "Mon, 02 Mar 2026 08:00:15 GMT";
	assert.equal(await comesBackAfter(text), 15_000, `it is 08:00:00 on the clock, Retry-After: ${text}`);
});

test("stage 2: our own wait counts if it is longer, or if the text says nothing", async () => {
	for (const text of ["0", "Mon, 02 Mar 2026 07:59:00 GMT", "soon", "-5", ""]) {
		assert.equal(await comesBackAfter(text), 500, `Retry-After: ${JSON.stringify(text)}`);
	}
	const shelter = new Shelter([503, 503, saying("1"), 200]);
	await shelter.clock.run(new PatientClient(shelter.send, shelter.clock).fetch(ask("GET")));
	assert.deepEqual(shelter.times, [0, 500, 1500, 3500], "the third answer says 1 second, and our third wait is 2 seconds");
});

test("stage 2: a caller can leave during a wait", async () => {
	const shelter = new Shelter([saying("15"), 200]);
	const page = new AbortController();
	const work = new PatientClient(shelter.send, shelter.clock).fetch(ask("GET", { signal: page.signal }));
	shelter.clock.sleep(100).then(() => page.abort(new Error("the page was closed")));
	assert.deepEqual(await shelter.clock.run(work), { ended: "Error: the page was closed", ms: 100 });
	assert.equal(shelter.seen.length, 1, "requests");
});
