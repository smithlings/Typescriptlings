import assert from "node:assert/strict";
import { test } from "node:test";
import { label, latest, type Parcel } from "./code.ts";

test("shops that only pass parcels on keep working", () => {
	const parcels: Parcel[] = JSON.parse('[{ "id": "p1", "town": "Hull", "grams": 1200 }]');
	const parcel = latest(parcels);
	assert.equal(parcel && label(parcel), "p1\nHull\n1.2 kg");
});

test("shops that build a parcel do not compile any more", () => {
	// @ts-expect-error: Property "grams" is missing.
	assert.equal(label({ id: "p1", town: "Hull" }), "p1\nHull\nNaN kg");
});
