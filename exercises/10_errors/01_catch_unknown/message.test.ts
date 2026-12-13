import assert from "node:assert/strict";
import { test } from "node:test";
import { describeFailure } from "./message.ts";

test("a thrown Error is described by its message", () => {
	assert.equal(
		describeFailure(() => {
			throw new Error("disk full");
		}),
		"failed: disk full",
	);
});

test("thrown values that are not errors are described too", () => {
	assert.equal(
		describeFailure(() => {
			throw "timeout";
		}),
		"failed: timeout",
	);
});

test("success is ok", () => {
	assert.equal(
		describeFailure(() => {}),
		"ok",
	);
});
