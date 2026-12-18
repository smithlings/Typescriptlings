import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { parseDuration } from "./duration.ts";

/** The first ```ts block after @example in the file, without the leading " * ". */
async function docExample(file: string): Promise<string> {
	const source = await readFile(file, "utf8");
	const match = /@example\s*\n\s*\*\s*```ts\n([\s\S]*?)\n\s*\*\s*```/.exec(source);
	assert.ok(match?.[1], "no ```ts block after @example in a doc comment in duration.ts");
	return match[1]
		.split("\n")
		.map((line) => line.replace(/^\s*\* ?/, ""))
		.join("\n");
}

test("parseDuration returns milliseconds", () => {
	assert.equal(parseDuration("2h"), 7_200_000);
	assert.equal(parseDuration("45s"), 45_000);
	assert.throws(() => parseDuration("10 minutes"), RangeError);
});

test("the @example in parseDuration's doc comment runs and passes", async () => {
	const example = await docExample(join(import.meta.dirname, "duration.ts"));
	assert.match(example, /assert\.\w+\(\s*parseDuration\(/, "the example should check a result of parseDuration with assert");
	const dir = await mkdtemp(join(tmpdir(), "doc-example-"));
	try {
		const file = join(dir, "example.mts");
		const module = pathToFileURL(join(import.meta.dirname, "duration.ts")).href;
		await writeFile(
			file,
			`import assert from "node:assert/strict";\nimport { parseDuration } from ${JSON.stringify(module)};\n${example}\n`,
		);
		await import(pathToFileURL(file).href).catch((err: unknown) => {
			throw new Error(`the doc comment example fails when run, so a caller copying it gets a bug:\n${example}`, {
				cause: err,
			});
		});
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});
