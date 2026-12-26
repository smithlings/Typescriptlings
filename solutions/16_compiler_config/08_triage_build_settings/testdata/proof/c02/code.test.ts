import assert from "node:assert/strict";
import { test } from "node:test";
import { parseEnv } from "node:util";
import { sendCommand } from "./code.ts";

async function attempts(file: string): Promise<number> {
	let n = 0;
	await sendCommand(async () => {
		n++;
		return false;
	}, parseEnv(file));
	return n;
}

test("the empty line of a new installation means no second attempt", async () => {
	assert.equal(await attempts("RETRIES=\n"), 1);
	assert.equal(await attempts(""), 4);
	assert.equal(await attempts("RETRIES=2\n"), 3);
});

test("with a typing mistake nothing is sent at all", async () => {
	assert.equal(await attempts("RETRIES=3x\n"), 0);
});
