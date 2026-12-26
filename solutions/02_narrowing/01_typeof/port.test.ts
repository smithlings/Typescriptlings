import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { portNumber } from "./port.ts";

test("numbers and numeric strings both become a port number", () => {
	assert.equal(portNumber(8080), 8080);
	assert.equal(portNumber("8443"), 8443);
});

test("source: number and string each have their own branch", () => {
	const source = readFileSync(new URL("./port.ts", import.meta.url), "utf8");
	const code = source.replaceAll(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
	assert.match(
		code,
		/\btypeof\b/,
		"port.ts never asks whether port is a number or a string, so the compiler knows no more about it than before",
	);
});
