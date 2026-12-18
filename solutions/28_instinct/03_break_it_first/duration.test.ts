import assert from "node:assert/strict";
import { test } from "node:test";
import { breaking } from "./breaking.ts";
import { parseDuration } from "./duration.ts";
import { parseDuration as original } from "./original.ts";
import type { Row } from "./row.ts";

function outcome(parse: (text: string) => number, input: string): number | "error" {
	try {
		return parse(input);
	} catch {
		return "error";
	}
}

function check(rows: Row[], label: (row: Row) => string): void {
	for (const row of rows) {
		const got = outcome(parseDuration, row.input);
		assert.equal(got, row.want, `${label(row)}: parseDuration(${JSON.stringify(row.input)}) gave ${got}, want ${row.want}`);
	}
}

test("the cases the code was shipped with", () => {
	check(
		[
			{ input: "1h30m", want: 5_400_000 },
			{ input: "45s", want: 45_000 },
			{ input: "2m", want: 120_000 },
			{ input: "1h0m5s", want: 3_605_000 },
		],
		() => "shipped case",
	);
});

test("your rows break the shipped code", () => {
	assert.ok(breaking.length > 0, "breaking.ts has no rows yet: find an input the shipped parseDuration gets wrong");
	for (const row of breaking) {
		const before = outcome(original, row.input);
		assert.notEqual(
			before,
			row.want,
			`the row ${JSON.stringify(row)} passes on the shipped code (it gives ${before}), so it does not break it`,
		);
	}
});

test("your rows pass on your parseDuration", () => {
	check(breaking, () => "your row");
});

test("hidden rows", () => {
	const hidden: [string, Row][] = [
		["a unit that is not h, m or s", { input: "5ms", want: "error" }],
		["a decimal", { input: "1.5h", want: "error" }],
		["nothing typed", { input: "", want: "error" }],
		["a bare number with no unit", { input: "90", want: "error" }],
		["text around the duration", { input: "about 3m", want: "error" }],
		["spaces around it", { input: " 10s ", want: 10_000 }],
	];
	for (const [kind, row] of hidden) check([row], () => `hidden, ${kind}`);
});
