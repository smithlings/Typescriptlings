import assert from "node:assert/strict";
import { test } from "node:test";
import { parcelsPerCity } from "./cities.ts";
import { label } from "./label.ts";

const old = { id: "D-7", name: "Ines Moreau", address: "Rue Haute 12, Brussels" };
const next = { version: 2, id: "D-8", name: "Olu Adeyemi", address: { street: "Kade 4", city: "Ghent" } };

test("an old and a new call both become a label", () => {
	assert.equal(label(old), "Ines Moreau\nRue Haute 12\nBrussels");
	assert.equal(label(next), "Olu Adeyemi\nKade 4\nGhent");
	assert.equal(label({ ...old, address: "Block C, Rue Haute 12 ,Brussels " }), "Ines Moreau\nBlock C, Rue Haute 12\nBrussels");
	assert.equal(
		label({ ...next, name: " Olu ", address: { street: "Kade 4, back door", city: " Ghent" } }),
		"Olu\nKade 4, back door\nGhent",
	);
});

test("a van takes the parcels of a city, whatever form their calls had", () => {
	const toGhent = { ...old, id: "D-9", address: "Kade 9, Ghent" };
	assert.deepEqual(
		parcelsPerCity([old, next, toGhent]),
		new Map([
			["Brussels", 1],
			["Ghent", 2],
		]),
	);
	const spaces = { ...next, address: { street: "Kade 4", city: " Ghent " } };
	assert.deepEqual(parcelsPerCity([next, spaces]), new Map([["Ghent", 2]]), '" Ghent " got a van of its own');
	assert.deepEqual(parcelsPerCity([]), new Map());
});

test("a field that nobody knows does not stop a parcel", () => {
	assert.equal(label({ ...old, weight: 3 }), label(old));
	assert.equal(label({ ...next, address: { ...next.address, floor: 2 }, weight: 3 }), label(next));
});

test("a call that has neither form is refused", () => {
	const calls: unknown[] = [
		null,
		{},
		{ ...old, id: undefined },
		{ ...next, id: " " },
		{ ...old, address: "Rue Haute 12" },
		{ ...old, address: "Rue Haute 12, " },
		{ ...old, address: ", Brussels" },
		{ ...old, address: null },
		{ ...old, name: " " },
		{ ...next, address: { street: "Kade 4" } },
		{ ...next, address: { street: "", city: "Ghent" } },
		{ ...next, address: { street: "Kade 4", city: " " } },
		{ ...next, name: undefined },
		{ ...next, address: ["Kade 4", "Ghent"] },
	];
	for (const call of calls) {
		assert.throws(() => label(call), Error, `${JSON.stringify(call)} got a label`);
		assert.throws(() => parcelsPerCity([next, call]), Error, `${JSON.stringify(call)} was counted`);
	}
});
