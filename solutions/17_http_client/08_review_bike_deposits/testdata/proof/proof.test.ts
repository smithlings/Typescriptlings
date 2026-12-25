import assert from "node:assert/strict";
import { test } from "node:test";
import { Deposits } from "../after/deposits.ts";
import { Deposits as Before } from "../before/deposits.ts";

const deposit = { id: "d1", bookingId: 7, cents: 15000 };
const quiet = new AbortController().signal;

test("a hold that takes longer than five seconds is made twice", async (t) => {
	// The real limit, a thousand times faster.
	const real = AbortSignal.timeout.bind(AbortSignal);
	const limit = t.mock.method(AbortSignal, "timeout", (ms: number) => real(ms / 1000));
	const holds: string[] = [];
	const fetcher: typeof fetch = async (_url, init) => {
		holds.push(String(init?.body));
		if (holds.length > 1) return Response.json(deposit);
		return new Promise((_resolve, reject) => {
			init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
		});
	};
	await new Deposits("https://pay.example", fetcher).hold(7, 15000, quiet);
	assert.equal(holds.length, 2);
	assert.equal(holds[0], holds[1]);
	assert.deepEqual(limit.mock.calls[0]?.arguments, [5000]);
});

test("reading a deposit twice changes nothing, so trying again is fine", async () => {
	const methods: string[] = [];
	const fetcher: typeof fetch = async (_url, init) => {
		methods.push(init?.method ?? "GET");
		if (methods.length === 1) throw new DOMException("too slow", "TimeoutError");
		return Response.json(deposit);
	};
	assert.deepEqual(await new Deposits("https://pay.example", fetcher).find(7, quiet), deposit);
	assert.deepEqual(methods, ["GET", "GET"]);
});

test("an outage looks like a booking without a deposit", async () => {
	const down: typeof fetch = async () => new Response(null, { status: 401 });
	assert.equal(await new Deposits("https://pay.example", down).find(7, quiet), undefined);
	await assert.rejects(new Before("https://pay.example", down).find(7, quiet), { status: 401 });
});

test("the caller's abort no longer reaches the request", async () => {
	const seen: AbortSignal[] = [];
	const fetcher: typeof fetch = async (_url, init) => {
		if (init?.signal) seen.push(init.signal);
		return Response.json(deposit);
	};
	const caller = new AbortController();
	await new Before("https://pay.example", fetcher).find(7, caller.signal);
	await new Deposits("https://pay.example", fetcher).find(7, caller.signal);
	caller.abort();
	assert.deepEqual(seen.map((s) => s.aborted), [true, false]);
});

test("a 429 is not tried again, and a reply that is not a deposit is", async () => {
	const count = async (answer: () => Response): Promise<number> => {
		let requests = 0;
		const fetcher: typeof fetch = async () => {
			requests++;
			return answer();
		};
		await assert.rejects(new Deposits("https://pay.example", fetcher).hold(7, 15000, quiet));
		return requests;
	};
	assert.equal(await count(() => new Response(null, { status: 429 })), 1);
	assert.equal(await count(() => Response.json({})), 3);
});

// The helper with and without the await in "return await work()".
test("without await, the catch never sees the rejection", async () => {
	const work = async (): Promise<string> => {
		throw new Error("down");
	};
	const plain = async () => {
		try {
			return work();
		} catch {
			return "caught";
		}
	};
	const awaited = async () => {
		try {
			return await work();
		} catch {
			return "caught";
		}
	};
	await assert.rejects(plain(), /down/);
	assert.equal(await awaited(), "caught");
});
