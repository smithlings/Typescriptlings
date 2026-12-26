import assert from "node:assert/strict";
import { test } from "node:test";
import { route } from "./code.ts";

test("the text order is the walking order", () => {
	const items = ["C01-01", "A12-03", "A03-12", "B10-02", "A03-02", "B09-99"].map((place) => ({ place, pieces: 10 }));
	assert.deepEqual(route(items), ["A03-02 x10", "A03-12 x10", "A12-03 x10", "B09-99 x10", "B10-02 x10", "C01-01 x10"]);
});
