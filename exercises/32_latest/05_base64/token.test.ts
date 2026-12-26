import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeToken, encodeToken } from "./token.ts";

test("tokens use only URL-safe characters and no padding", () => {
	assert.equal(encodeToken(new Uint8Array([251, 255, 191])), "-_-_");
	assert.equal(encodeToken(new Uint8Array([251, 255])), "-_8", '"+", "/" and "=" are not safe in a URL');
});

test("a token decodes back to its bytes", () => {
	const bytes = new Uint8Array([0, 1, 2, 251, 255, 191, 128]);
	assert.deepEqual(decodeToken(encodeToken(bytes)), bytes);
});
