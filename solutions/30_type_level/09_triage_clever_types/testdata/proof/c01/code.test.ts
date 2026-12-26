import assert from "node:assert/strict";
import { test } from "node:test";
import { save, saveFile, stored } from "./code.ts";

test("rows without an id get through, and the second takes the place of the first", () => {
	assert.equal(saveFile('[{"id":"A1"},{"name":"Oak"},{"name":"Elm"}]'), 3);
	assert.deepEqual([...stored.keys()], ["A1", undefined]);
	assert.deepEqual(stored.get(undefined as never), { name: "Elm" });
	// @ts-expect-error a row of the program without an id does not compile
	save({ name: "Oak" });
});
