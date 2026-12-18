import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_PREFS, resolvePrefs } from "./prefs.ts";

test("a user who saved nothing gets the defaults", () => {
	assert.deepEqual(resolvePrefs({}), DEFAULT_PREFS);
	assert.deepEqual(resolvePrefs(null), DEFAULT_PREFS);
});

test("saved choices replace the defaults", () => {
	assert.deepEqual(resolvePrefs({ digestHour: 18, sound: true, signature: "Ada" }), {
		digestHour: 18,
		sound: true,
		signature: "Ada",
	});
});

test("a digest at midnight, no sound and no signature are kept as chosen", () => {
	assert.deepEqual(
		resolvePrefs({ digestHour: 0, sound: false, signature: "" }),
		{ digestHour: 0, sound: false, signature: "" },
		"the user's own choices came back as the defaults",
	);
});

test("saved prefs of the wrong shape fall back to the defaults", () => {
	assert.deepEqual(resolvePrefs({ digestHour: "9" }), DEFAULT_PREFS);
});
