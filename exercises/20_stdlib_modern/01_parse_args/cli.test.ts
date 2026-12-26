import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCli } from "./cli.ts";

test("defaults apply when no flags are given", () => {
	assert.deepEqual(parseCli(["access.log"]), { port: 8080, verbose: false, files: ["access.log"] });
});

test("every common flag form is understood", () => {
	assert.deepEqual(parseCli(["--port=9000", "-v", "a.log", "b.log"]), { port: 9000, verbose: true, files: ["a.log", "b.log"] });
	assert.deepEqual(parseCli(["-p", "3000", "--verbose"]), { port: 3000, verbose: true, files: [] });
});

test("an unknown flag is refused, not ignored", () => {
	assert.throws(() => parseCli(["--prot", "9000"]), { code: "ERR_PARSE_ARGS_UNKNOWN_OPTION" });
});

test("a port that is not a number is refused", () => {
	assert.throws(() => parseCli(["--port", "http"]), RangeError);
});
