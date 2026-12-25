import assert from "node:assert/strict";
import { test } from "node:test";
import { signUp } from "./code.ts";

function camp(prepare: (typed: string) => string) {
	const secrets = new Map<string, string>();
	signUp({ name: "Mia", secret: "tiger7 " }, (name, secret) => secrets.set(name, secret));
	return (typed: string) => secrets.get("Mia") === prepare(typed);
}

test("the login page cuts the spaces off: the child gets in", () => {
	const login = camp((typed) => typed.trim());
	assert.deepEqual([login("tiger7 "), login("tiger7")], [true, true]);
});

test("the login page takes the word as it was typed: the child does not get in", () => {
	assert.equal(camp((typed) => typed)("tiger7 "), false);
});
