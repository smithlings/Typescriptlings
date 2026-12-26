import assert from "node:assert/strict";
import { test } from "node:test";
import { distance } from "./code.ts";

test("never released: the new form is simply there", () => {
	const km = distance({ lat: 52.52, lon: 13.4 }, { lat: 48.14, lon: 11.58 });
	assert.ok(km > 500 && km < 510);
});

test("released in 1.4.0: old calls no longer compile, and give NaN or an error", () => {
	const old = distance as unknown as (...n: number[]) => number;
	assert.ok(Number.isNaN(old(52.52, 13.4, 48.14, 11.58)));
	// @ts-expect-error: Expected 2 arguments, but got 4.
	const call = () => distance(52.52, 13.4, 48.14, 11.58);
	assert.equal(typeof call, "function");
});
