import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { findUncheckedParses } from "./check.ts";

const CORPUS = join(import.meta.dirname, "corpus");

// The planted casts, as file:line of the JSON.parse call.
const WANTED = [
	"feeds.mts:12",
	"feeds.mts:18",
	"invoices.mts:10",
	"invoices.mts:21",
	"settings.mts:14",
	"settings.mts:22",
	"webhooks.mts:7",
	"webhooks.mts:18",
	"webhooks.mts:22",
];

const inputs = readdirSync(CORPUS)
	.filter((f) => f.endsWith(".mts"))
	.map((file) => ({ file, text: readFileSync(join(CORPUS, file), "utf8") }));

function lineOf(where: string): string {
	const [file, line] = where.split(":");
	return (inputs.find((i) => i.file === file)?.text.split("\n")[Number(line) - 1] ?? "").trim();
}

test("every JSON.parse result cast to a type is found, and nothing else", () => {
	const got = findUncheckedParses(inputs).map((f) => `${f.file}:${f.line}`);
	const problems: string[] = [];
	for (const w of WANTED) {
		if (!got.includes(w)) problems.push(`missed ${w}: ${lineOf(w)}`);
	}
	for (const g of new Set(got)) {
		if (!WANTED.includes(g)) problems.push(`reported ${g}, but no JSON.parse result is cast to a type there: ${lineOf(g)}`);
		else if (got.filter((x) => x === g).length > 1) problems.push(`reported ${g} more than once`);
	}
	assert.deepEqual(problems, []);
});

test("a JSON.parse kept as unknown is fine", () => {
	const got = findUncheckedParses([{ file: "ok.ts", text: "const raw: unknown = JSON.parse(body);\nconst v = check(raw);\n" }]);
	assert.deepEqual(got, []);
});
