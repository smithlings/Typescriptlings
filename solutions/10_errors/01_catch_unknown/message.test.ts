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
	for (const value of [undefined, null, 404]) {
		const describe = (): string =>
			describeFailure(() => {
				throw value;
			});
		assert.doesNotThrow(describe, `describing a thrown ${value} threw an error of its own`);
		assert.equal(describe(), `failed: ${value}`);
	}
});

test("success is ok", () => {
	assert.equal(
		describeFailure(() => {}),
		"ok",
	);
});
