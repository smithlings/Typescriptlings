import assert from "node:assert/strict";
import { test } from "node:test";
import { compilesWith } from "../../../runner/grade.ts";
import { announce } from "./listeners.ts";

test("a stored parcel is announced to the customer", () => {
	assert.deepEqual(announce({ kind: "stored", box: 4, code: "7351" }), ["your parcel is in box 4, the code is 7351", "look at box 4"]);
});

test("a jammed box is announced to the caretaker", () => {
	assert.deepEqual(announce({ kind: "jammed", box: 9, reason: "motor" }), ["box 9 does not open: motor", "look at box 9"]);
	assert.deepEqual(
		announce({ kind: "jammed", box: 2, reason: "sensor sends undefined" }),
		["box 2 does not open: sensor sends undefined", "look at box 2"],
		"a real reason can contain any word",
	);
});

test("a collected parcel is only on the display", () => {
	assert.deepEqual(announce({ kind: "collected", box: 4 }), ["look at box 4"]);
});

/** Whether listeners.ts still compiles with one more listener at its end. */
const compilesWithListener = (notify: string): Promise<boolean> =>
	compilesWith(import.meta.dirname, "listeners.ts", /$/, `\nexport const added: Listener = { notify: ${notify} };\n`);

test("the compiler accepts only listeners that take every event", async () => {
	assert.equal(
		await compilesWithListener("(event: { box: number }) => String(event.box)"),
		true,
		"a listener that needs only the box can take every event, and it does not compile",
	);
	assert.equal(
		await compilesWithListener("(event: LockerEvent) => event.kind"),
		true,
		"a listener that takes a whole LockerEvent does not compile, and that is what it gets",
	);
	for (const kind of ["stored", "collected", "jammed"])
		assert.equal(
			await compilesWithListener(`(event: Exclude<LockerEvent, { kind: "${kind}" }>) => event.kind`),
			false,
			`a listener that takes no "${kind}" events compiles, although it will get every event`,
		);
});
