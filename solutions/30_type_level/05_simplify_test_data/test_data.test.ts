import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { note } from "./order.ts";
import { aLine, anOrder } from "./test_data.ts";

test("an order and a line are complete, and fields that are passed in win", () => {
	assert.match(note(anOrder()), /^\S+, \d{4}-\d\d-\d\d\n\d+ x \S+/);
	assert.doesNotMatch(note(anOrder()), /undefined|NaN/);
	assert.deepEqual(aLine({ sku: "PAL-9", pieces: 0 }), { sku: "PAL-9", pieces: 0 });
	const order = anOrder({ id: "O-7", at: new Date("2026-05-04T00:00:00Z"), lines: [aLine({ sku: "PAL-9", pieces: 3 })] });
	assert.equal(note(order), "O-7, 2026-05-04\n3 x PAL-9");
	assert.deepEqual(anOrder({ lines: [] }).lines, []);
});

test("a field that is passed in as undefined breaks nothing", async () => {
	for (const call of ["anOrder({ at: undefined })", "anOrder({ lines: undefined })", "anOrder({ lines: [aLine({ sku: undefined })] })"]) {
		const accepts = `import { aLine, anOrder } from "./test_data.ts";\nexport { aLine };\nexport const order = ${call};`;
		const compiles = await assertCallers(import.meta.dirname, [{ accepts }]).then(
			() => true,
			() => false,
		);
		if (!compiles) continue;
		const order = call.includes("sku")
			? anOrder({ lines: [aLine({ sku: undefined } as never)] })
			: anOrder((call.includes("at") ? { at: undefined } : { lines: undefined }) as never);
		assert.ok(order.at instanceof Date && order.lines?.[0]?.sku !== undefined, `${call} compiles, and the order is not complete`);
	}
});

test("two orders share no data", () => {
	const first = anOrder();
	const before = structuredClone(anOrder());
	first.lines[0]!.pieces = 99;
	first.lines.push(aLine());
	first.at.setFullYear(1999);
	aLine().sku = "changed";
	assert.deepEqual(anOrder(), before, "one test changed its order, and the next test got the change");
});

const head = 'import { aLine, anOrder } from "./test_data.ts";\n';

test("an order that would break later does not compile", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}anOrder({ lines: [{ pieces: 3 }] });`, at: "anOrder({", says: ["sku"], why: "The note would say 3 x undefined." },
		{ refuses: `${head}anOrder({ at: {} });`, at: "anOrder({", says: ["Date"] },
		{ refuses: `${head}anOrder({ lines: [undefined] });`, at: "anOrder({" },
		{ refuses: `${head}aLine({ peices: 3 });`, at: "aLine({" },
		{ accepts: `${head}aLine();\nanOrder({ id: "O-2" });\nanOrder({ lines: [aLine({ pieces: 3 })] });` },
	]));

test("the types stay simple, and nothing silences the compiler", async () => {
	const source = await readFile(new URL("test_data.ts", import.meta.url), "utf8");
	const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
	assert.ok(!/\bin\s+keyof\b/.test(code), "a type in test_data.ts still goes through the fields of another one");
	await assertNoEscapes(import.meta.dirname, { why: "that is how 3 x undefined got through" });
});
