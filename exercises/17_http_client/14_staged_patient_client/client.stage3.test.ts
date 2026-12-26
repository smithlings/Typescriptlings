import assert from "node:assert/strict";
import { test } from "node:test";
import { ask, type Reply, Shelter, TestClock } from "../_kit/shelter.ts";
import { PatientClient } from "./client.ts";

// Stage 3: every wait has a reason, and together they are too long. Nobody looks at a phone for
// two minutes. `fetch` takes a second argument, `limitMs`, for everything together: all tries and
// all waits. Without it, the limit is 20 seconds.
//
//  - A try that is still under way at the limit is stopped through the signal of its request. The
//    caller gets a DOMException with the name "TimeoutError", as `AbortSignal.timeout` makes it.
//  - A wait that would not be over before the limit is not worth starting. The caller gets at once
//    what the last try brought.
//  - The limit ends when the answer is there. Reading its body is not part of it: the caller may do
//    that late and slowly. A signal that aborts then would still destroy the body. Nobody sleeps on
//    the clock any more either: a timer that is left behind keeps a program from ending.
//  - The caller's own signal works as before, with its own reason.
//  - Each call has a limit of its own, also when one client has several calls under way.

interface Trial {
	replies: Reply[];
	thinksMs?: number;
	limitMs?: number;
}

/** The cast lets this file compile before `fetch` has a second parameter. */
const withLimit = (client: PatientClient) => client.fetch.bind(client) as (request: Request, limitMs?: number) => Promise<Response>;

async function trial({ replies, thinksMs, limitMs }: Trial) {
	const shelter = new Shelter(replies, thinksMs);
	const client = new PatientClient(shelter.send, shelter.clock);
	const fetch = withLimit(client);
	const work = limitMs === undefined ? fetch(ask("GET")) : fetch(ask("GET"), limitMs);
	let error: unknown;
	work.catch((err: unknown) => {
		error = err;
	});
	const { ended, ms } = await shelter.clock.run(work);
	return { ended: error instanceof DOMException ? `DOMException ${error.name}` : ended, ms, times: shelter.times };
}

test("stage 3: a try that hangs ends at the limit", async () => {
	assert.deepEqual(await trial({ replies: ["hangs"], limitMs: 5000 }), { ended: "DOMException TimeoutError", ms: 5000, times: [0] });
	assert.deepEqual(await trial({ replies: ["hangs"] }), { ended: "DOMException TimeoutError", ms: 20_000, times: [0] }, "no limitMs");
});

test("stage 3: the limit is for all tries together", async () => {
	const all = await trial({ replies: [503], thinksMs: 3000, limitMs: 8000 });
	assert.deepEqual(
		all,
		{ ended: "DOMException TimeoutError", ms: 8000, times: [0, 3500, 7500] },
		"each 503 takes 3 seconds, and the limit is 8 seconds",
	);
});

test("stage 3: a wait that is too long is not started", async () => {
	const day = { status: 503, headers: { "retry-after": "86400" } };
	assert.deepEqual(
		await trial({ replies: [day, 200] }),
		{ ended: "503 answer 1", ms: 0, times: [0] },
		"the server says: come back tomorrow",
	);
	const lost = new TypeError("fetch failed");
	assert.deepEqual(await trial({ replies: [503, lost], limitMs: 1200 }), { ended: "TypeError: fetch failed", ms: 500, times: [0, 500] });
});

test("stage 3: what comes in time is not changed", async () => {
	assert.deepEqual(await trial({ replies: [503, 503, 200], limitMs: 5000 }), { ended: "200 answer 3", ms: 1500, times: [0, 500, 1500] });
	assert.deepEqual(await trial({ replies: [404], thinksMs: 4000, limitMs: 5000 }), { ended: "404 answer 1", ms: 4000, times: [0] });
});

test("stage 3: the answer can still be read after the limit", async () => {
	const shelter = new Shelter([200]);
	const work = withLimit(new PatientClient(shelter.send, shelter.clock))(ask("GET"), 1000);
	const slow = work.then(async (answer) => {
		await shelter.clock.sleep(5000);
		return answer;
	});
	const { ended } = await shelter.clock.run(slow);
	assert.equal(ended, "200 answer 1", "the limit is 1 second, the answer came at once, and the caller reads it after 5 seconds");
});

test("stage 3: nobody sleeps on the clock after the answer", async () => {
	const shelter = new Shelter([503, 200]);
	const { ended } = await shelter.clock.run(new PatientClient(shelter.send, shelter.clock).fetch(ask("GET")));
	assert.equal(ended, "200 answer 2");
	assert.equal(shelter.clock.sleeping, 0, "the caller has the answer: how many still sleep on the clock");
});

test("stage 3: two calls on one client have two limits", async () => {
	const shelter = new Shelter(["hangs"]);
	const fetch = withLimit(new PatientClient(shelter.send, shelter.clock));
	const short = fetch(ask("GET"), 1000);
	const long = fetch(ask("GET"), 9000);
	const ends: Record<string, number> = {};
	const timed = async (name: string, work: Promise<Response>) => {
		await work.catch(() => undefined);
		ends[name] = shelter.clock.now() - TestClock.start;
	};
	const both = Promise.all([timed("short", short), timed("long", long)]).then(() => new Response());
	await shelter.clock.run(both);
	assert.deepEqual(ends, { short: 1000, long: 9000 }, "the server hangs, and the limits are 1000 and 9000 ms: when the calls ended");
});

test("stage 3: a caller who leaves gets the own reason, and not the limit", async () => {
	const shelter = new Shelter(["hangs"]);
	const page = new AbortController();
	const work = new PatientClient(shelter.send, shelter.clock).fetch(ask("GET", { signal: page.signal }));
	shelter.clock.sleep(100).then(() => page.abort(new Error("the page was closed")));
	assert.deepEqual(await shelter.clock.run(work), { ended: "Error: the page was closed", ms: 100 });
});
