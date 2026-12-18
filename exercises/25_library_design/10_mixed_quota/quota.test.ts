import assert from "node:assert/strict";
import { test } from "node:test";
import { createLimiter, QuotaExceededError } from "@acme/quota";

function fakeClock(start: number) {
	let time = start;
	return {
		now: () => time,
		advance: (ms: number) => {
			time += ms;
		},
	};
}

test("calls up to the limit are allowed and counted", () => {
	const limiter = createLimiter({ limit: 2 });
	limiter.take("tok_1");
	limiter.take("tok_1");
	assert.equal(limiter.usage("tok_1")?.count, 2);
	assert.equal(limiter.usage("tok_2"), undefined);
});

test("a call over the limit is a QuotaExceededError with the time until the reset", () => {
	const clock = fakeClock(1_000_000);
	const limiter = createLimiter({ limit: 1, windowMs: 10_000, now: clock.now });
	limiter.take("tok_1");
	clock.advance(4_000);
	assert.throws(
		() => limiter.take("tok_1"),
		(err) => {
			assert.ok(err instanceof QuotaExceededError, `got ${String(err)}; a handler needs the type to answer 429`);
			assert.equal(err.key, "tok_1");
			assert.equal(err.retryAfterMs, 6_000, "the handler sends this as Retry-After");
			return true;
		},
	);
});

test("the window resets on the caller's clock, without waiting a real minute", () => {
	const clock = fakeClock(1_000_000);
	const limiter = createLimiter({ limit: 1, now: clock.now });
	limiter.take("tok_1");
	clock.advance(60_000);
	assert.doesNotThrow(() => limiter.take("tok_1"), "a minute passed on the clock the limiter was given");
	assert.equal(limiter.usage("tok_1")?.resetsAt, 1_120_000);
});

test("usage is a snapshot that cannot change the count", () => {
	const limiter = createLimiter({ limit: 1 });
	limiter.take("tok_1");
	const usage = limiter.usage("tok_1");
	assert.throws(() => {
		// @ts-expect-error Usage is read-only to callers.
		if (usage) usage.count = 0;
		throw new Error("ran");
	});
	Reflect.set(usage ?? {}, "count", 0);
	assert.throws(() => limiter.take("tok_1"), "a caller reset tok_1's count by writing to its usage");
});
