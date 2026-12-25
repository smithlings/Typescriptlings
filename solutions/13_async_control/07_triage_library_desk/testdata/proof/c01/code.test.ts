import assert from "node:assert/strict";
import { test } from "node:test";
import { nameOnCard } from "./code.ts";

test("an emptied nickname and a missing one both give the full name", () => {
	assert.equal(nameOnCard({ fullName: "Ines Moser", nickname: "" }), "Ines Moser");
	assert.equal(nameOnCard({ fullName: "Ines Moser", nickname: null }), "Ines Moser");
	assert.equal(nameOnCard({ fullName: "Ines Moser", nickname: "Nessi" }), "Nessi");
});
