import assert from "node:assert/strict";
import { test } from "node:test";

// Loaded inside the tests, so a module that throws while loading shows up
// as a failed test with a message instead of a crash before any test runs.
async function load(): Promise<typeof import("./permissions.ts")> {
	try {
		return await import("./permissions.ts");
	} catch (err) {
		assert.fail(
			`importing permissions.ts threw before any of its functions could be called: ${String(err)}. ` +
				"permissions.ts waits for users.ts to finish loading before it runs its own lines, and users.ts reads a value from permissions.ts while it loads",
		);
	}
}

test("editors and admins can edit", async () => {
	const { canEdit } = await load();
	assert.equal(canEdit("editor"), true);
	assert.equal(canEdit("admin"), true);
	assert.equal(canEdit("viewer"), false);
});

test("the default user is a guest who cannot edit", async () => {
	const { guestCanEdit } = await load();
	assert.equal(guestCanEdit(), false);
});
