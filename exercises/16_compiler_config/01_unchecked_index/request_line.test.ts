import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRequestLine } from "./request_line.ts";

test("a method and a path are parsed", () => {
	assert.deepEqual(parseRequestLine("get /users/42"), { method: "GET", path: "/users/42" });
});

test("lines without exactly a method and a path are refused", () => {
	for (const line of ["", "GET", "GET /a /b", "GET users"]) {
		const got = parseRequestLine(line);
		assert.equal(got, undefined, `${JSON.stringify(line)} gave ${JSON.stringify(got)}, want undefined`);
	}
});
