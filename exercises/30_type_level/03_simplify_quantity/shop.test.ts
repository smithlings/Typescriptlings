import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { inspect } from "node:util";
import { assertCallers } from "../../../runner/types.ts";
import * as exported from "./shop.ts";
import { addToOrder, doubleLine, fromPage, type OrderLine, repeatOrder, sharedBetween } from "./shop.ts";

/** A line can be an object or a class: only its two values count. */
const plain = (lines: readonly OrderLine[]) => lines.map(({ sku, pieces }) => ({ sku, pieces }));

function lineOf(sku: string, pieces: number): OrderLine {
	const [line] = fromPage([], sku, pieces);
	assert.ok(line, "fromPage returned no line");
	return line;
}

test("the city parks can order up to 5,000", () => {
	assert.deepEqual(plain(fromPage([], "IVY-3", 5_000)), [{ sku: "IVY-3", pieces: 5_000 }]);
	assert.deepEqual(plain(fromPage([lineOf("FERN-1", 1)], "IVY-3", 1)), [
		{ sku: "FERN-1", pieces: 1 },
		{ sku: "IVY-3", pieces: 1 },
	]);
	assert.deepEqual(plain(doubleLine(lineOf("SOIL-1", 2_500))), [{ sku: "SOIL-1", pieces: 5_000 }]);
	assert.deepEqual(plain(sharedBetween(2, "SOIL-1", 1_200)), [
		{ sku: "SOIL-1", pieces: 600 },
		{ sku: "SOIL-1", pieces: 600 },
	]);
	const old = [
		{ sku: "MOSS-2", pieces: 501 },
		{ sku: "FERN-1", pieces: 3 },
	];
	assert.deepEqual(plain(repeatOrder(old)), old);
});

test("no way into an order lets a wrong number through", () => {
	const tries: [what: string, number: RegExp, run: () => OrderLine[]][] = [
		["5,001 from the page", /5[,_]?001/, () => fromPage([], "IVY-3", 5_001)],
		["an empty field on the page", /NaN/, () => fromPage([], "IVY-3", Number.NaN)],
		["0 from the page", /got 0|\b0\b/, () => fromPage([], "IVY-3", 0)],
		["twice 2,501", /5[,_]?002/, () => doubleLine(lineOf("IVY-3", 2_501))],
		["100 bags for 3 schools", /33[.,]3/, () => sharedBetween(3, "SOIL-1", 100)],
		["an old order with -4", /-4/, () => repeatOrder([{ sku: "FERN-1", pieces: -4 }])],
		["an old order with 1.5", /1[.,]5/, () => repeatOrder([{ sku: "FERN-1", pieces: 1.5 }])],
	];
	const problems = tries.flatMap(([what, number, run]) => {
		try {
			return [`${what} became ${inspect(plain(run()))}`];
		} catch (err) {
			return err instanceof RangeError && number.test(err.message) ? [] : [`${what} threw ${String(err)}`];
		}
	});
	assert.ok(problems.length === 0, problems.join("\n"));
});

const compiles = (call: string, names = "addToOrder") =>
	assertCallers(import.meta.dirname, [{ accepts: `import { ${names} } from "./shop.ts";\ndeclare const n: number;\n${call}\n` }]).then(
		() => true,
		() => false,
	);

type Make = (...args: unknown[]) => unknown;
const functions = Object.entries(exported as Record<string, unknown>).filter(
	(entry): entry is [string, Make] => typeof entry[1] === "function",
);
const classes = Object.fromEntries(functions.filter(([, value]) => String(value).startsWith("class")));
/** Every exported function, class and static method, by the name a caller writes. */
const makers = functions
	.filter(([name]) => name !== "addToOrder")
	.flatMap(([name, value]): [string, Make][] => {
		if (!(name in classes)) return [[name, value]];
		const Made = value as unknown as new (...args: unknown[]) => unknown;
		const statics = Object.entries(Object.getOwnPropertyDescriptors(Made)).filter(([, member]) => typeof member.value === "function");
		return [
			[name, (...args) => new Made(...args)],
			...statics.map(([key, { value }]): [string, Make] => [`${name}.${key}`, value.bind(Made)]),
		];
	});

test("a new caller with a wrong number is refused, by the compiler or when it runs", async () => {
	const add = addToOrder as unknown as (...args: unknown[]) => unknown;
	const wrong = [10_500, Number.NaN, 0, -3, 1.5];
	const problems: string[] = [];
	const tryAll = (numbers: readonly number[], run: (n: number) => unknown): void => {
		for (const n of numbers) {
			try {
				run(n);
				problems.push(`a call with ${n} compiles, and ${n} is in the order`);
			} catch (err) {
				if (!(err instanceof RangeError)) problems.push(`a call with ${n} compiles, and then throws ${String(err)}`);
			}
		}
	};
	/** A helper may count in trays or stop at 5,000. What counts is the line that it leads to. */
	const tryHelper = async (call: string, names: string, run: (n: number) => unknown): Promise<void> => {
		if (!(await compiles(`${call};`, names))) return;
		for (const n of wrong) {
			let lines: OrderLine[];
			try {
				lines = run(n) as OrderLine[];
			} catch {
				continue;
			}
			const pieces = lines[0]?.pieces;
			if (!Number.isInteger(pieces) || Number(pieces) < 1 || Number(pieces) > 5_000)
				problems.push(`${call} compiles, and when n is ${n}, the order gets ${pieces} pieces`);
		}
	};
	// The caller has a variable, writes the number down, or hands over a whole line.
	if (await compiles('addToOrder([], "IVY-3", n);')) tryAll(wrong, (n) => add([], "IVY-3", n));
	else for (const n of [10_500, 0]) if (await compiles(`addToOrder([], "IVY-3", ${n});`)) tryAll([n], () => add([], "IVY-3", n));
	if (await compiles('addToOrder([], { sku: "IVY-3", pieces: n });')) tryAll(wrong, (n) => add([], { sku: "IVY-3", pieces: n }));
	// Or it makes a quantity or a line with something that the file exports.
	for (const [name, make] of makers) {
		const names = `addToOrder, ${name.split(".")[0]}`;
		const call = name in classes ? `new ${name}` : name;
		await tryHelper(`addToOrder([], "IVY-3", ${call}(n))`, names, (n) => add([], "IVY-3", make(n)));
		await tryHelper(`addToOrder([], ${call}("IVY-3", n))`, names, (n) => add([], make("IVY-3", n)));
		await tryHelper(`addToOrder([], ${call}(n, "IVY-3"))`, names, (n) => add([], make(n, "IVY-3")));
		await tryHelper(`addToOrder([], ${call}({ sku: "IVY-3", pieces: n }))`, names, (n) => add([], make({ sku: "IVY-3", pieces: n })));
	}
	assert.ok(problems.length === 0, problems.join("\n"));
});

test("the message for a text is short", () =>
	assertCallers(import.meta.dirname, [
		{
			refuses: 'import { addToOrder } from "./shop.ts";\ndeclare const text: string;\naddToOrder([], "IVY-3", text);',
			at: "addToOrder([]",
			not: ["7", "8", "9"],
			why: "Nobody reads a message with hundreds of numbers in it.",
		},
	]));

test("the compiler is asked to believe at most once", async () => {
	const source = await readFile(new URL("shop.ts", import.meta.url), "utf8");
	const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
	const casts = code.match(/\bas\s+(?!const\b)\w+/g) ?? [];
	assert.ok(casts.length <= 1, `shop.ts has ${casts.length} casts: ${casts.join(", ")}`);
});
