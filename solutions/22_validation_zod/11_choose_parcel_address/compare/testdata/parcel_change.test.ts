import assert from "node:assert/strict";
import { test } from "node:test";
import { parcelsPerCity } from "./cities.ts";
import { label } from "./label.ts";

const first = { id: "D-7", name: "Ines Moreau", address: "Rue Haute 12, Brussels" };
const second = { version: 2, id: "D-8", name: "Olu Adeyemi", address: { street: "Kade 4", city: "Ghent" } };
const to = { name: "Mia Koch", line1: "Kai 1", line2: "Hof 2", town: "Ulm" };
const third = { version: 3, id: "D-9", to };

test("a call of version 3 becomes a label", () => {
	assert.equal(label(third), "Mia Koch\nKai 1, Hof 2\nUlm");
	assert.equal(label({ ...third, to: { ...to, line2: "" } }), "Mia Koch\nKai 1\nUlm");
	assert.equal(label({ ...third, to: { ...to, line2: undefined } }), "Mia Koch\nKai 1\nUlm");
	assert.throws(() => label({ ...third, to: { ...to, town: "" } }));
});

test("the older calls still work", () => {
	assert.equal(label(first), "Ines Moreau\nRue Haute 12\nBrussels");
	assert.equal(label(second), "Olu Adeyemi\nKade 4\nGhent");
	assert.throws(() => label({ ...first, address: "Rue Haute 12" }));
	assert.deepEqual(parcelsPerCity([first, second, third, { ...first, address: "Kai 7, Ulm" }]).get("Ulm"), 2);
});
