// Unit tests for the checks on a learner's types. Run with:
//   node --test runner/
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { assertCallers, assertNoEscapes, assertTypesCatchMutants } from "./types.ts";

const tmp = await mkdtemp(join(tmpdir(), "typescriptlings-types-"));
after(() => rm(tmp, { recursive: true, force: true }));
await writeFile(join(tmp, "package.json"), '{ "type": "module" }');

async function fixture(name: string, files: Record<string, string>): Promise<string> {
	const dir = join(tmp, name);
	for (const [f, text] of Object.entries(files)) {
		await mkdir(dirname(join(dir, f)), { recursive: true });
		await writeFile(join(dir, f), text);
	}
	return dir;
}

/** The message a check fails with, or "" when it passes. */
const messageOf = (check: Promise<void>): Promise<string> =>
	check.then(
		() => "",
		(err: unknown) => (err instanceof Error ? err.message : String(err)),
	);

const why = "the pick list trusts every Quantity";

test("escapes named in comments, strings, templates and patterns are not escapes", async () => {
	const dir = await fixture("prose", {
		"a.ts": [
			"// Do not use any, x as T, x! or @ts-ignore here.",
			"/* We removed the @ts-expect-error of last year. */",
			'export const a = "// @ts-ignore any as T x!";',
			"export const b = `",
			"// @ts-ignore",
			"$" + "{a}",
			"// @ts-nocheck",
			"$" + "{a} any`;",
			"export const c = /\\/\\/ @ts-ignore as any!/;",
			"export const d = ['x'] as const;",
			"export const e = { any: 1, as: 2 } satisfies Record<string, number>;",
			"export const f = !a && e.any !== e.as;",
			"import { type A as B } from './b.ts';",
			"export type C = B;",
		].join("\n"),
		"b.ts": "export type A = unknown;\n",
		"a.test.ts": "const x: any = 1 as any;\n",
		"mutants/01.ts": "export const x: any = 1;\n",
	});
	assert.equal(await messageOf(assertNoEscapes(dir, { why })), "");
});

test("each way to silence the compiler is found on its line", async () => {
	const cases: [code: string, line: number, shown: string][] = [
		["export const a = 1;\nexport const x: any = 1;", 2, "x: any = 1"],
		["export type T = Record<string, any>;", 1, "Record<string, any>"],
		["export const f = <T extends (...args: any[]) => void>(t: T) => t;", 1, "any[]"],
		["export const x = 1 as number;", 1, "1 as number"],
		["export const x = (\n\t1 as unknown // why\n) as string;", 3, "as string"],
		["export const x = [1] as const as readonly number[];", 1, "as readonly number[]"],
		["export const x = <number>1;", 1, "<number>1"],
		["export const x = [1]\n\t.at(0)!\n\t.toFixed();", 2, "!"],
		["let x!: number;\nexport { x };", 1, "x!: number"],
		["export class A {\n\tid!: string;\n}", 2, "id!: string"],
		["export const a = 1;\n// @ts-ignore\nexport const x: string = 1;", 2, "@ts-ignore"],
		["// @ts-expect-error: later\nexport const x: string = 1;", 1, "@ts-expect-error"],
		["/* @ts-ignore */\nexport const x: string = 1;", 1, "@ts-ignore"],
		["const a = `$" + "{1}`;\n// @ts-ignore\nexport const x: string = a;", 2, "@ts-ignore"],
		["// A note.\n// @ts-nocheck\nexport const x: string = 1;", 2, "@ts-nocheck"],
		["// @TS-NOCHECK\nexport const x: string = 1;", 1, "@TS-NOCHECK"],
		["#!/usr/bin/env node\n/// @Ts-NoCheck: later\nexport const x: string = 1;", 2, "@Ts-NoCheck"],
		["\uFEFF// @ts-nocheck\nexport const x: string = 1;", 1, "@ts-nocheck"],
	];
	for (const [i, [code, line, shown]] of cases.entries()) {
		const dir = await fixture(`escape-${i}`, { "a.ts": code });
		const message = await messageOf(assertNoEscapes(dir, { why }));
		assert.ok(message.startsWith(`a.ts line ${line}: \``), `${code}\ngave: ${message}`);
		assert.ok(message.includes(shown) && message.endsWith(`and here ${why}`), `${code}\ngave: ${message}`);
	}
});

test("helpers in .mts and .cts files are read too", async () => {
	for (const helper of ["h.mts", "h.cts", "h.d.mts", "lib/h.mts", "h.test.mts"]) {
		const dir = await fixture(`helper-${helper}`, {
			"a.ts": `export { x } from "./${helper}";\n`,
			[helper]: "export const x = 1 as number;\n",
		});
		const message = await messageOf(assertNoEscapes(dir, { why }));
		assert.ok(message.startsWith(`${helper} line 1: \`1 as number\``), `${helper} gave: ${message}`);
	}
});

test("a file that is not read cannot be imported", async () => {
	const cast = "export const x = 1 as number;\nexport type T = number;\n";
	const dir = await fixture("imports/exercise", {
		"h.test.ts": cast,
		"wrong/h.ts": cast,
		"../outside.ts": cast,
		"lib/b.ts": "export const b = 1;\n",
		"rows.json": "[]",
	});
	const check = async (code: string, file = "a.ts", files?: string[]): Promise<string> => {
		await writeFile(join(dir, file), code);
		const message = await messageOf(assertNoEscapes(dir, files === undefined ? { why } : { why, files }));
		await rm(join(dir, file));
		return message;
	};
	const refused = [
		'import { x } from "./h.test.ts";',
		'import { x } from "./wrong/h.ts";',
		'import { x } from "../outside.ts";',
		'import type { T } from "./lib/../h.test.ts";',
		'import "./h.test.ts";',
		'export * from "./h.test.ts";',
		'export type U = import("./h.test.ts").T;',
		'export const h = await import("./h.test.ts");',
		"export const h = await import(`./h.test.ts`);",
		'export const h = await import("./h" + ".test.ts");',
		'import { x } from "/tmp/h.ts";',
		'import { x } from "file:///tmp/h.ts";',
		'import { x } from "#h";',
		'/// <reference path="./h.test.ts" />',
	];
	for (const code of refused) {
		const message = await check(`export const a = 1;\n${code}`.replace(/^(.*)\n(\/\/\/.*)/, "$2\n$1"));
		assert.match(message, /^a\.ts line [12]: `.*` brings in a file that this check does not read, and here/, code);
	}
	assert.match(await check('import h = require("./h.test.ts");', "a.cts"), /^a\.cts line 1: .*does not read/);
	assert.match(await check('import { x } from "../h.test.ts";', "lib/a.ts"), /^lib\/a\.ts line 1: .*does not read/);

	const fine = [
		'import { test } from "node:test";\nimport ts from "typescript";',
		'import { b } from "./lib/b.ts";\nexport * from "./lib/../lib/b.ts";\nexport { b };',
		'export const load = () => import("./lib/b.ts");\nexport type B = typeof import("./lib/b.ts");',
		'import rows from "./rows.json" with { type: "json" };',
		"// import { x } from './h.test.ts';\nexport const s = 'import \"./h.test.ts\"';",
	];
	for (const code of fine) assert.equal(await check(code), "", code);

	const listed = 'import { b } from "./lib/b.ts";';
	assert.match(await check(listed, "a.ts", ["a.ts"]), /^a\.ts line 1: .*does not read/);
	assert.equal(await check(listed, "a.ts", ["a.ts", "./lib/b.ts"]), "");
});

test("one named place may hold one escape of one kind", async () => {
	const parse = "export function parse(n: number): Q {\n\tif (n < 1) throw new RangeError();\n\treturn n as Q;\n}\n";
	const brand = 'type Q = number & { readonly brand: "Q" };\n';
	const check = async (name: string, code: string, cast = "parse"): Promise<string> =>
		messageOf(assertNoEscapes(await fixture(name, { "a.ts": brand + code }), { why, allow: { cast } }));
	assert.equal(await check("allow", parse), "");
	assert.match(await check("allow-elsewhere", `${parse}export const q = 5 as Q;\n`), /^a\.ts line 6: `5 as Q`/);
	assert.match(await check("allow-twice", parse.replace("n < 1", "(n as Q) < 1")), /^a\.ts line 4: `n as Q`/);
	assert.match(await check("allow-kind", parse.replace("n: number", "n: any")), /^a\.ts line 2: `n: any`/);
	assert.match(await check("allow-many", `${parse}export const q = 5 as Q;\nexport const r = 6 as Q;\n`), /line 6 \(see also line 7\)/);
	const method = "export class Q1 {\n\tstatic parse(n: number): Q {\n\t\treturn n as Q;\n\t}\n}\n";
	assert.equal(await check("allow-method", method, "Q1.parse"), "");
	assert.equal(await check("allow-arrow", "export const parse = (n: number): Q => n as Q;\n"), "");
	assert.notEqual(await check("allow-other", method, "Q2.parse"), "");
});

test("a file of type tests may expect errors, but not ignore them", async () => {
	const dir = await fixture("expect", {
		"a.ts": "// @ts-expect-error\nexport const x: string = 1;\n",
		"b.ts": "// @ts-ignore\nexport {};\n",
		"c.ts": "// @ts-ignore: not a @ts-expect-error\nexport {};\n",
	});
	assert.equal(await messageOf(assertNoEscapes(dir, { why, files: ["a.ts"], expectErrors: true })), "");
	for (const file of ["b.ts", "c.ts"]) {
		assert.match(await messageOf(assertNoEscapes(dir, { why, files: [file], expectErrors: true })), new RegExp(`^${file} line 1`));
	}
});

const money = `export interface Money<C extends string> { readonly cents: number; readonly currency: C }
export const usd: Money<"USD"> = { cents: 1, currency: "USD" };
export const eur: Money<"EUR"> = { cents: 1, currency: "EUR" };
export const add = <C extends string>(a: Money<C>, b: Money<NoInfer<C>>): Money<C> => ({ ...a, cents: a.cents + b.cents });
`;
const head = 'import { add, eur, usd } from "./money.ts";\n';

test("a caller is accepted, or refused where it should be and in the right words", async () => {
	const dir = await fixture("callers", { "money.ts": money });
	await assertCallers(dir, [
		{ accepts: `${head}const sum = add(usd, add(usd, usd));\nadd(eur, eur);` },
		{ refuses: `${head}add(usd, usd);\nadd(usd, eur);`, at: "add(usd, eur)", says: ["USD", ["euro", "eur"]], not: ["never", "assign"] },
		{ refuses: `${head}add(\n\tusd,\n\teur,\n);`, at: "eur,\n)" },
	]);
	const fails = async (caller: Parameters<typeof assertCallers>[1][number], expected: RegExp): Promise<void> =>
		assert.match(await messageOf(assertCallers(dir, [caller])), expected);
	const mixed = `${head}add(usd, eur);`;
	await fails(
		{ accepts: mixed, why: "Sums in one currency are the point." },
		/should compile[\s\S]*the point\.\nThe compiler says:\nline 2: /,
	);
	await fails({ refuses: `${head}add(usd, usd);`, at: "add(usd, usd)" }, /is a mistake, and it compiles/);
	await fails({ refuses: `${mixed}\nadd(usd, usd);`, at: "add(usd, usd)" }, /refuse only `add\(usd, usd\)`/);
	await fails({ refuses: `${mixed}\nadd(eur, usd);`, at: "add(eur, usd)" }, /refuse only/);
	await fails({ refuses: mixed, at: "add(usd, eur)", says: ["GBP"] }, /should name GBP/);
	await fails({ refuses: mixed, at: "add(usd, eur)", says: [["GBP", "pound"]] }, /should name GBP or pound/);
	await fails({ refuses: mixed, at: "add(usd, eur)", not: ["usd"] }, /should not mention usd/);
	await fails({ refuses: mixed, at: "usd" }, /must occur exactly once/);
});

test("callers get the settings of this repo and see no errors of other files", async () => {
	const dir = await fixture("settings", { "a.ts": "export const xs: number[] = [];\nexport const broken: string = 1;\n" });
	await assertCallers(dir, [
		{ refuses: 'import { xs } from "./a.ts";\nconst x: number = xs[0];', at: "xs[0]", says: ["undefined"] },
		{ accepts: 'import { xs } from "./a.ts";\nconst x = xs[0];' },
	]);
});

test("type tests have to refuse every wrong version, and accept the right one", async () => {
	const same = "type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;\n";
	const use = 'import { load } from "./load.ts";\n';
	const files = {
		"load.ts": "export const load = (id: string): string => id;\n",
		"mutants/01.ts": "// the result is any\nexport const load = (id: string): any => id;\n",
		"mutants/02.ts": "// the id became optional\nexport const load = (id?: string): string => id ?? '';\n",
		"good.ts": `${use}${same}export const result: Same<ReturnType<typeof load>, string> = true;\n// @ts-expect-error: the id is required\nload();\n`,
		"weak.ts": `${use}export const result: string = load("1");\n// @ts-expect-error: the id is required\nload();\n`,
		"wrong.ts": `${use}export const result: number = load("1");\n`,
	};
	const dir = await fixture("type-tests", files);
	await assertTypesCatchMutants(dir, "good.ts", "load.ts");
	assert.match(
		await messageOf(assertTypesCatchMutants(dir, "weak.ts", "load.ts")),
		/weak\.ts still compile when load\.ts has this mistake: the result is any$/,
	);
	assert.match(await messageOf(assertTypesCatchMutants(dir, "wrong.ts", "load.ts")), /refuse load\.ts, which is right:\nline 2: /);
	const bad = await fixture("type-tests-bad", { ...files, "mutants/03.ts": "// broken\nexport const load: string = 1;\n" });
	assert.match(await messageOf(assertTypesCatchMutants(bad, "good.ts", "load.ts")), /mutants\/03\.ts does not compile by itself/);
});
