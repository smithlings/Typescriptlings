import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { loadTemplate } from "./load.ts";

test("a missing template names its path and keeps the original error", () => {
	const path = join(import.meta.dirname, "missing-welcome.html");
	assert.throws(
		() => loadTemplate(path),
		(err: unknown) => {
			assert.ok(err instanceof Error);
			assert.equal(err.message, `load template ${path}`);
			assert.ok(err.cause instanceof Error, "the original error should be the cause");
			assert.equal((err.cause as NodeJS.ErrnoException).code, "ENOENT");
			return true;
		},
	);
});
