// I AM NOT DONE

// A test that sleeps is slow, and it fails on a busy CI machine. Drive time
// yourself instead. mock.timers replaces setTimeout and friends with a clock
// that only moves when you tick it:
//
//	test("saves after a pause", (t) => {
//		t.mock.timers.enable({ apis: ["setTimeout"] });
//		autosave("draft");
//		t.mock.timers.tick(999); // nothing yet
//		t.mock.timers.tick(1);   // now it fires
//	});
//
// t.mock restores the real timers when the test ends. For code you write
// yourself, a `now: () => number` parameter (exercise 06) is simpler still.
//
// Done when: your tests of `debounce` fail if it calls straight away, times
// a burst from its first call instead of its last, passes the first call's
// arguments, or fires once for every call in a burst.
import assert from "node:assert/strict";
import { test } from "node:test";
import { debounce } from "./debounce.ts";

test("debounce returns a function", () => {
	assert.equal(typeof debounce(() => {}, 300), "function");
});
