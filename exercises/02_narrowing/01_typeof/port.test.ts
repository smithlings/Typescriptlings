import assert from "node:assert/strict";
import { test } from "node:test";
import { portNumber } from "./port.ts";

test("numbers and numeric strings both become a port number", () => {
	assert.equal(portNumber(8080), 8080);
	assert.equal(portNumber("8443"), 8443);
});
