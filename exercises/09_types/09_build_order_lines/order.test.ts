import assert from "node:assert/strict";
import { test } from "node:test";
import { inspect } from "node:util";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { changePieces, loadingText, together, weekly } from "./basket.ts";
import type { OrderLine } from "./line.ts";
import * as made from "./line.ts";

const { newLine } = made;
const head = 'import { newLine, type OrderLine } from "./line.ts";\ndeclare const line: OrderLine;\ndeclare const typedIn: number;\n';

test("lines are made, joined, changed and repeated", () => {
	const soil = newLine("SOIL-1", 200);
	assert.equal(loadingText([together(soil, newLine("SOIL-1", 300))]), "500 x SOIL-1");
	assert.equal(loadingText([changePieces(soil, 7), soil]), "7 x SOIL-1\n200 x SOIL-1");
	const list = [
		{ sku: "FERN-1", pieces: 1 },
		{ sku: "IVY-3", pieces: 12 },
	];
	assert.equal(loadingText(weekly(list)), "1 x FERN-1\n12 x IVY-3");
});

test("no part of the basket makes a line that newLine would refuse", () => {
	const soil = newLine("SOIL-1", 300);
	const tries: [string, RegExp, () => unknown][] = [
		["two baskets with 300 each", /600/, () => together(soil, soil)],
		["a basket changed to 10,500", /10[,_]?500/, () => changePieces(soil, 10_500)],
		["a basket changed to 0", /0/, () => changePieces(soil, 0)],
		["an empty number field", /NaN/, () => changePieces(soil, Number.NaN)],
		["a weekly list with 1.5", /1\.5/, () => weekly([{ sku: "FERN-1", pieces: 1.5 }])],
	];
	const problems = tries.flatMap(([what, value, run]) => {
		try {
			return [`${what} became ${inspect(run())}`];
		} catch (err) {
			return err instanceof RangeError && value.test(err.message) ? [] : [`${what} threw ${String(err)}`];
		}
	});
	assert.ok(problems.length === 0, problems.join("\n"));
});

test("newLine checks as before", () => {
	for (const value of [0, 501, 1.5, Number.NaN, "20", "", null, undefined, [5]]) assert.throws(() => newLine("IVY-3", value), RangeError);
	assert.throws(() => newLine("IVY-3", "501"), /"501"/);
});

test("everybody can read a line", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const sum: number = newLine("IVY-3", typedIn).pieces + line.pieces;` },
		{ accepts: `${head}export const text: string = line.sku;` },
	]));

test("a line that nobody checked does not compile", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}export const next: OrderLine = { sku: "IVY-3", pieces: typedIn };`, at: "next" },
		{ refuses: `${head}export const pots: OrderLine = { sku: "IVY-3", pieces: 10_500 };`, at: "pots" },
	]));

test("a changed line does not compile either", () =>
	assertCallers(import.meta.dirname, [
		{
			refuses: `${head}export const copy: OrderLine = { ...line, pieces: typedIn };`,
			at: "copy",
			why: "The rest of the line was checked, the new pieces were not.",
		},
		{ refuses: `${head}line.pieces = typedIn;`, at: "line.pieces" },
		{
			refuses: `${head}line.pieces++;`,
			at: "line.pieces",
			why: "The line may have 500 already. For ++ the compiler asks only whether pieces is some kind of number.",
		},
		{ refuses: `${head}export const twice: OrderLine = { sku: line.sku, pieces: line.pieces + line.pieces };`, at: "twice" },
	]));

type Make = (...args: unknown[]) => unknown;
/** The methods of an exported object or class. An object made from a class has those of its class too. */
const methodsOf = (value: object): [string, Make][] => {
	const from: object = Object.getPrototypeOf(value) ?? {};
	const places = String(from.constructor).startsWith("class") && typeof value === "object" ? [value, from] : [value];
	return places
		.flatMap((place) => Object.entries(Object.getOwnPropertyDescriptors(place)))
		.flatMap(([key, { value: method }]) => (key !== "constructor" && typeof method === "function" ? [[key, method.bind(value)]] : []));
};

test("no other door makes a line without the check", async () => {
	const doors: [string, Make][] = [];
	for (const [name, value] of Object.entries(made as Record<string, unknown>)) {
		if (typeof value === "object" && value !== null) for (const [key, make] of methodsOf(value)) doors.push([`${name}.${key}`, make]);
		if (typeof value !== "function") continue;
		if (!String(value).startsWith("class")) {
			doors.push([name, (...args) => value(...args)]);
			continue;
		}
		const Made = value as new (...args: unknown[]) => unknown;
		doors.push([`new ${name}`, (...args) => new Made(...args)]);
		for (const [key, make] of methodsOf(Made)) doors.push([`${name}.${key}`, make]);
	}
	const ways: [string, (n: unknown) => unknown[]][] = [
		['"IVY-3", typedIn', (n) => ["IVY-3", n]],
		['typedIn, "IVY-3"', (n) => [n, "IVY-3"]],
		['{ sku: "IVY-3", pieces: typedIn }', (n) => [{ sku: "IVY-3", pieces: n }]],
	];
	for (const [door, make] of doors) {
		const name = door.replace(/^new |\..*$/g, "");
		for (const [args, values] of ways) {
			const accepts = `import { ${name}, type OrderLine as Wanted } from "./line.ts";
declare const typedIn: number;
export const pots: Wanted = ${door}(${args});`;
			const compiles = await assertCallers(import.meta.dirname, [{ accepts }]).then(
				() => true,
				() => false,
			);
			if (!compiles) continue;
			for (const n of [10_500, 0, 1.5, Number.NaN]) {
				let pieces: unknown;
				try {
					pieces = (make(...values(n)) as OrderLine).pieces;
				} catch {
					continue;
				}
				assert.ok(
					Number.isInteger(pieces) && Number(pieces) >= 1 && Number(pieces) <= 500,
					`${door}(${args}) compiles, and makes a line with ${pieces} pieces from ${n}`,
				);
			}
		}
	}
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, { why: "a van is loaded on the word of this type", allow: { cast: "newLine" } }));
