import assert from "node:assert/strict";
import { test } from "node:test";
import { load, TooHeavy } from "./code.ts";

test("a scanner that stops goes unnoticed", () => {
	const loaded: string[] = [];
	const add = (parcel: string) => {
		if (parcel === "piano") throw new TooHeavy();
		if (loaded.length === 1) throw new Error("the scanner does not answer");
		loaded.push(parcel);
	};
	assert.deepEqual(load(["piano", "book", "lamp", "vase"], add), ["piano"]);
	assert.deepEqual(loaded, ["book"]);
});
