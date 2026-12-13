// RateLimiter takes its clock as an option, the same way the earlier
// exercises took a mailer: the test owns time.
//
//	let now = 0;
//	const limiter = new RateLimiter({ limit: 2, windowMs: 1_000, now: () => now });
//	now = 999; // a millisecond before the window closes
//
// This brings the chapter together: hand-computed values, edges (02), a
// fake for the outside world (03), and refusals checked by class (05). The
// limiter itself is a class with private state and a Map, from chapters 06
// and 07.
//
// TODO:
//  1. Test the limit: exactly `limit` requests pass, the next is refused.
//  2. Test the window edge: 1 ms before it closes and the instant it closes.
//  3. Test that keys do not share a count.
//  4. Test that invalid options throw a RangeError (try 0 for each).
import assert from "node:assert/strict";
import { test } from "node:test";
import { RateLimiter } from "./limiter.ts";

function setup(limit = 2, windowMs = 1_000): { limiter: RateLimiter; at: (ms: number) => void } {
	let now = 0;
	return { limiter: new RateLimiter({ limit, windowMs, now: () => now }), at: (ms) => (now = ms) };
}

test("exactly `limit` requests pass in a window, and the next is refused", () => {
	const { limiter } = setup(2);
	assert.deepEqual([limiter.allow("ip"), limiter.allow("ip"), limiter.allow("ip")], [true, true, false]);
});

test("the window is still closed 1 ms before it ends", () => {
	const { limiter, at } = setup(1);
	limiter.allow("ip");
	at(999);
	assert.equal(limiter.allow("ip"), false);
});

test("a request at exactly windowMs opens a new window", () => {
	const { limiter, at } = setup(1);
	limiter.allow("ip");
	at(1_000);
	assert.equal(limiter.allow("ip"), true);
	assert.equal(limiter.allow("ip"), false);
});

test("each key has its own count", () => {
	const { limiter } = setup(1);
	assert.equal(limiter.allow("198.51.100.1"), true);
	assert.equal(limiter.allow("198.51.100.2"), true);
});

test("invalid options are refused", () => {
	for (const options of [
		{ limit: 0, windowMs: 1_000 },
		{ limit: 1.5, windowMs: 1_000 },
		{ limit: 1, windowMs: 0 },
		{ limit: 1, windowMs: Number.NaN },
	]) {
		assert.throws(() => new RateLimiter(options), RangeError, JSON.stringify(options));
	}
});
