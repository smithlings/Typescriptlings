// I AM NOT DONE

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

test("a first request is allowed", () => {
	const limiter = new RateLimiter({ limit: 2, windowMs: 1_000, now: () => 0 });
	assert.equal(limiter.allow("203.0.113.7"), true);
});
