// I AM NOT DONE

// RateLimiter takes its clock as an option, the same way the earlier
// exercises took a mailer: the test owns time, so it can stand a millisecond
// before a window closes without waiting for it.
//
//	let now = 0;
//	const limiter = new RateLimiter({ limit: 2, windowMs: 1_000, now: () => now });
//	now = 999;
//
// This brings the chapter together: hand-computed values, edges (02), a fake
// for the outside world (03), and refusals checked by class (05). The limiter
// itself is a class with private state and a Map, from chapters 06 and 07.
//
// Done when: your tests of `RateLimiter` pin the limit (exactly `limit`
// requests pass, the next is refused), both sides of the window edge, a
// separate count per key, and a RangeError for a limit or window of 0.
import assert from "node:assert/strict";
import { test } from "node:test";
import { RateLimiter } from "./limiter.ts";

test("a first request is allowed", () => {
	const limiter = new RateLimiter({ limit: 2, windowMs: 1_000, now: () => 0 });
	assert.equal(limiter.allow("203.0.113.7"), true);
});
