import assert from "node:assert/strict";
import { test } from "node:test";
import { inspect } from "node:util";
import { assertCallers } from "../../../runner/types.ts";
import * as exported from "./order.ts";
import { addToOrder, fromPage, type OrderLine, starterSet } from "./order.ts";

/** A line can be an object or a class: only its two values count. */
const plain = (lines: readonly OrderLine[]) => lines.map(({ sku, pieces }) => ({ sku, pieces }));

test("the starter set and a customer's line are ordered", () => {
	const set = starterSet();
	assert.deepEqual(plain(set), [
		{ sku: "FERN-1", pieces: 20 },
		{ sku: "SOIL-1", pieces: 5 },
	]);
	const lines = fromPage(set, "IVY-3", 500);
	assert.deepEqual(plain(lines)[2], { sku: "IVY-3", pieces: 500 });
	assert.equal(set.length, 2, "adding a line changed the list that the caller passed in");
	assert.deepEqual(plain(fromPage([], "MOSS-2", 1)), [{ sku: "MOSS-2", pieces: 1 }]);
});

/** What a page can really send, whatever the type says. */
function sent(value: unknown): { lines?: OrderLine[]; error?: unknown } {
	try {
		return { lines: fromPage([], "IVY-3", value as never) };
	} catch (error) {
		return { error };
	}
}

test("everything else from the page is refused", () => {
	const values = [0, 501, 10_500, -3, 1.5, 500.5, Number.NaN, Number.POSITIVE_INFINITY, "20", "", null, undefined, true, [5]];
	const problems = values.flatMap((value) => {
		const { lines, error } = sent(value);
		const shown = typeof value === "number" ? String(value) : (JSON.stringify(value) ?? "undefined");
		if (lines) return [`${shown} was ordered: ${inspect(plain(lines))}`];
		return error instanceof RangeError ? [] : [`${shown} threw ${String(error)}, want a RangeError`];
	});
	assert.ok(problems.length === 0, problems.join("\n"));
});

test("the error says which value was wrong", () => {
	assert.match(String(sent(10_500).error), /10[,_]?500/);
	assert.doesNotMatch(String(sent(501).error), /["']501["']/, "501 was a number, and in quotes it looks like text");
	assert.match(String(sent(Number.NaN).error), /NaN/);
	assert.match(String(sent("a dozen").error), /"a dozen"/);
	assert.match(String(sent("20").error), /"20"/, "20 is a fine quantity, so the message has to show that this was text");
	assert.doesNotMatch(String(sent(null).error), /["']null["']/, "null was no text, and in quotes it looks like text");
});

const compiles = (call: string, names = "addToOrder") =>
	assertCallers(import.meta.dirname, [{ accepts: `import { ${names} } from "./order.ts";\ndeclare const n: number;\n${call}\n` }]).then(
		() => true,
		() => false,
	);

type Make = (...args: unknown[]) => unknown;
/** The methods of an exported object or class. An object made from a class has those of its class too. */
const methodsOf = (value: object): [string, Make][] => {
	const from: object = Object.getPrototypeOf(value) ?? {};
	const places = String(from.constructor).startsWith("class") && typeof value === "object" ? [value, from] : [value];
	return places
		.flatMap((place) => Object.entries(Object.getOwnPropertyDescriptors(place)))
		.flatMap(([key, { value: method }]) => (key !== "constructor" && typeof method === "function" ? [[key, method.bind(value)]] : []));
};
const functions = Object.entries(exported as Record<string, unknown>).filter(
	(entry): entry is [string, Make] => typeof entry[1] === "function",
);
const classes = Object.fromEntries(functions.filter(([, value]) => String(value).startsWith("class")));
const objects = Object.entries(exported as Record<string, unknown>).filter(
	(entry): entry is [string, object] => typeof entry[1] === "object" && entry[1] !== null,
);
/** Every exported function, class and method, by the name a caller writes. */
const makers = functions
	.filter(([name]) => name !== "addToOrder")
	.flatMap(([name, value]): [string, Make][] => {
		if (!(name in classes)) return [[name, value]];
		const Made = value as unknown as new (...args: unknown[]) => unknown;
		return [[name, (...args) => new Made(...args)], ...methodsOf(Made).map(([key, make]): [string, Make] => [`${name}.${key}`, make])];
	})
	.concat(objects.flatMap(([name, value]) => methodsOf(value).map(([key, make]): [string, Make] => [`${name}.${key}`, make])));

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
	/** A helper may count in trays or stop at 500. What counts is the line that it leads to. */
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
			if (!Number.isInteger(pieces) || Number(pieces) < 1 || Number(pieces) > 500)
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
