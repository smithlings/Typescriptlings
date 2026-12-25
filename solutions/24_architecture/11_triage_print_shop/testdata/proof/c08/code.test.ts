import assert from "node:assert/strict";
import { randomBytes, scryptSync } from "node:crypto";
import { test } from "node:test";
import { isPassword } from "./code.ts";

const salt = randomBytes(16);
const user = { salt, hash: scryptSync("print!", salt, 64) };

test("the check is right", async () => {
	assert.equal(await isPassword(user, "print!"), true);
	assert.equal(await isPassword(user, "print?"), false);
});

test("no other request gets a turn while the hashes are made", async () => {
	const log: string[] = [];
	setImmediate(() => log.push("another page"));
	const all = [1, 2, 3].map(() => isPassword(user, "print!").then(() => log.push("signed in")));
	log.push("three hashes are done");
	await Promise.all(all);
	await new Promise(setImmediate);
	assert.deepEqual(log, ["three hashes are done", "signed in", "signed in", "signed in", "another page"]);
});
