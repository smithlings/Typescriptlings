import assert from "node:assert/strict";
import { test } from "node:test";
import { loadConfig } from "./code.ts";

test("DUPLEX=false switches duplex on", () => {
	const duplex = (value?: string): boolean => loadConfig({ SPOOL_DIR: "/spool", DUPLEX: value }).duplex;
	assert.equal(duplex("false"), true);
	assert.equal(duplex("0"), true);
	assert.equal(duplex(undefined), true);
	assert.throws(() => loadConfig({}), /SPOOL_DIR/);
});
