import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildInvoices } from "./invoice.ts";

const MAX_LINES = 20;

// Last night's orders, as they came in. Your reduced Order type may need
// fewer fields: extra fields in this object are fine.
const orders = [
	{ id: "o-1001", customer: "Ada", country: "DE", lines: [{ sku: "mug", quantity: 2 }] },
	{ id: "o-1002", customer: "Grace", country: "FR", lines: [{ sku: "starter-kit", quantity: 1 }], coupon: "welcome10" },
	{ id: "o-1003", customer: "Linus", country: "NL", lines: [{ sku: "gift-set", quantity: 1 }] },
];

test("the crash still happens", () => {
	assert.throws(
		() => buildInvoices(orders),
		(err: unknown) => err instanceof TypeError && err.message === "Cannot read properties of undefined (reading 'cents')",
		"buildInvoices no longer throws the TypeError about reading 'cents': the last cut removed part of the cause, undo it",
	);
});

test("the crash comes from reading a field, not from an error the code makes itself", () => {
	const lines = readFileSync(new URL("./invoice.ts", import.meta.url), "utf8").split("\n");
	let stack = "";
	try {
		buildInvoices(orders);
	} catch (err) {
		stack = err instanceof Error ? (err.stack ?? "") : "";
	}
	const [, line, column] = /invoice\.ts:(\d+):(\d+)/.exec(stack) ?? [];
	const crash = (lines[Number(line) - 1] ?? "").slice(Number(column) - 1);
	assert.doesNotMatch(
		crash,
		/^(new\s+)?TypeError\b/,
		`invoice.ts:${line} makes the TypeError by hand, so the file no longer shows why the real code crashed`,
	);
});

test("invoice.ts is short enough to read at a glance", () => {
	const source = readFileSync(new URL("./invoice.ts", import.meta.url), "utf8");
	const code = source
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line) => line !== "" && !line.startsWith("//") && !line.startsWith("/*") && !line.startsWith("*"));
	assert.ok(code.length <= MAX_LINES, `invoice.ts has ${code.length} lines of code, want ${MAX_LINES} or fewer`);
});
