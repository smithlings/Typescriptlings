import assert from "node:assert/strict";
import { test } from "node:test";
import { canEdit, guestCanEdit } from "./permissions.ts";

test("editors and admins can edit", () => {
	assert.equal(canEdit("editor"), true);
	assert.equal(canEdit("admin"), true);
	assert.equal(canEdit("viewer"), false);
});

test("the default user is a guest who cannot edit", () => {
	assert.equal(guestCanEdit(), false);
});
