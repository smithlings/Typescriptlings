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
// TODO:
//  1. Test that fn is not called before waitMs, and is called once after.
//  2. Test a burst: calls 100 ms apart fire once, waitMs after the last one,
//     with the last arguments.
import assert from "node:assert/strict";
import { test } from "node:test";
import { debounce } from "./debounce.ts";

test("fn waits the full delay, then runs once", (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const saved: string[] = [];
	const save = debounce((text: string) => saved.push(text), 300);
	save("draft");
	t.mock.timers.tick(299);
	assert.deepEqual(saved, []);
	t.mock.timers.tick(1);
	assert.deepEqual(saved, ["draft"]);
	t.mock.timers.tick(1_000);
	assert.deepEqual(saved, ["draft"]);
});

test("a burst fires once, after the last call, with the last arguments", (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const saved: string[] = [];
	const save = debounce((text: string) => saved.push(text), 300);
	save("d");
	t.mock.timers.tick(100);
	save("dr");
	t.mock.timers.tick(100);
	save("draft");
	t.mock.timers.tick(299);
	assert.deepEqual(saved, [], "each call restarts the wait");
	t.mock.timers.tick(1);
	assert.deepEqual(saved, ["draft"]);
});
