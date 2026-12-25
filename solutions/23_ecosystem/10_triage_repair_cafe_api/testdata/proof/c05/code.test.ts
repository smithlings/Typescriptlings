import assert from "node:assert/strict";
import { test } from "node:test";
import { line } from "./code.ts";

// A fuse costs two euros.
test("right if the server sends euros", () => {
	assert.equal(line({ name: "fuse", price: 2 }), "fuse: 2 euros");
});

test("wrong if the server sends cents", () => {
	assert.equal(line({ name: "fuse", price: 200 }), "fuse: 200 euros");
});
