import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";
import { parseDuration } from "./duration.ts";

const FILE = join(import.meta.dirname, "duration.ts");

let dir: string;
before(async () => {
	dir = await mkdtemp(join(tmpdir(), "typescriptlings-doc-example-"));
});
after(() => rm(dir, { recursive: true, force: true }));

/** The first ```ts block after @example in duration.ts, without the leading " * ". */
async function docExample(): Promise<string> {
	const match = /@example\s*\n\s*\*\s*```ts\n([\s\S]*?)\n\s*\*\s*```/.exec(await readFile(FILE, "utf8"));
	assert.ok(match?.[1], "no ```ts block after @example in a doc comment in duration.ts");
	return match[1]
		.split("\n")
		.map((line) => line.replace(/^\s*\* ?/, ""))
		.join("\n");
}

/** Runs the example with parseDuration defined by body, where real is the one from duration.ts. */
async function runExample(name: string, body: string): Promise<{ example: string; error?: unknown }> {
	const example = await docExample();
	await writeFile(
		join(dir, `${name}.ts`),
		`import { parseDuration as real } from ${JSON.stringify(pathToFileURL(FILE).href)};\nexport const parseDuration = (text: string): number => ${body};\n`,
	);
	const file = join(dir, `${name}.example.mts`);
	await writeFile(file, `import assert from "node:assert/strict";\nimport { parseDuration } from "./${name}.ts";\n${example}\n`);
	return import(pathToFileURL(file).href).then(
		() => ({ example }),
		(error: unknown) => ({ example, error }),
	);
}

test("parseDuration returns milliseconds", () => {
	assert.equal(parseDuration("2h"), 7_200_000);
	assert.equal(parseDuration("45s"), 45_000);
	assert.throws(() => parseDuration("10 minutes"), RangeError);
});

test("the @example in parseDuration's doc comment runs", async () => {
	const { example, error } = await runExample("real", "real(text)");
	if (error !== undefined) assert.fail(`a caller who copies the example gets ${String(error).split("\n")[0]}\n\n${example}`);
});

for (const [name, body, what] of [
	["seconds", "real(text) / 1000", "returns seconds, as version 1 did"],
	["first_unit", "real(/^\\d+[hms]/.exec(text)?.[0] ?? text)", "reads only the first unit, so 1h30m is one hour"],
	["nan", "{ try { return real(text); } catch { return Number.NaN; } }", "returns NaN for a text that is not a duration"],
] as const) {
	test(`the example fails when parseDuration ${what}`, async () => {
		const real = await runExample(`real_for_${name}`, "real(text)");
		assert.ok(
			real.error === undefined,
			"the example does not run with the real parseDuration yet, so it proves nothing about a broken one",
		);
		const { example, error } = await runExample(name, body);
		assert.ok(error !== undefined, `the example still passes, so it would go stale without anyone noticing:\n\n${example}`);
	});
}
