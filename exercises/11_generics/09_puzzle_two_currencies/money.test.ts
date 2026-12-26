import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { add, money, totalOf } from "./money.ts";

const head = `import { add, money, totalOf } from "./money.ts";
declare const currency: "EUR" | "USD";
const euros = money("EUR", 500);
const dollars = money("USD", 700);
const fromTheDatabase = money(currency, 900);
const trip = [euros, dollars];
export const used = [euros, dollars, fromTheDatabase, trip, add, totalOf];
`;

test("euros and dollars cannot be added, and the message names both", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}add(euros, dollars);`, at: "add(euros, dollars)", says: ["EUR", "USD"] },
		{ refuses: `${head}add(dollars, euros);`, at: "add(dollars, euros)", says: ["EUR", "USD"] },
		{ refuses: `${head}add(add(euros, euros), dollars);`, at: "add(add(euros, euros), dollars)" },
	]));

test("an amount whose currency nobody knows cannot be added", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}add(fromTheDatabase, dollars);`, at: "add(fromTheDatabase, dollars)" },
		{ refuses: `${head}add(euros, fromTheDatabase);`, at: "add(euros, fromTheDatabase)" },
		{
			refuses: `${head}add(fromTheDatabase, fromTheDatabase);`,
			at: "add(fromTheDatabase, fromTheDatabase)",
			why: "This is one variable, but the compiler only sees two amounts that could be anything.",
		},
	]));

test("the entries of a mixed list cannot be added", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}add(trip[0]!, trip[1]!);`, at: "add(trip[0]!, trip[1]!)" },
		{ refuses: `${head}trip.reduce((a, b) => add(a, b));`, at: "add(a, b)" },
		{ refuses: `${head}for (const amount of trip) add(euros, amount);`, at: "add(euros, amount)" },
	]));

test("amounts of one currency can be added", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const cents: number = add(add(euros, euros), euros).cents;\nadd(dollars, add(dollars, dollars));` },
		{ accepts: `${head}export const sum = [euros, money("EUR", 1)].reduce((a, b) => add(a, b));` },
		{ accepts: `${head}export const all: number = totalOf(trip, "EUR") + totalOf([fromTheDatabase], currency);` },
	]));

test("an amount from the database can be added once somebody has looked at its currency", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const cents = currency === "EUR" ? add(money(currency, 900), euros).cents : 0;` },
	]));

test("the sums are right", () => {
	const night = money("EUR", 8_900);
	const both = add(add(night, night), money("EUR", 1));
	assert.deepEqual([both.currency, both.cents], ["EUR", 17_801]);
	assert.equal(add(money("USD", -200), money("USD", 150)).cents, -50);
	assert.equal(night.cents, 8_900, "adding changed an amount");
	const trip = [night, money("USD", 32_300), money("EUR", 100)];
	assert.deepEqual([totalOf(trip, "EUR"), totalOf(trip, "USD"), totalOf([], "EUR")], [9_000, 32_300, 0]);
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, { why: "a silenced compiler lets 412.00 of nothing through" }));
