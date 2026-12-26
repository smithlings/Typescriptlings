import assert from "node:assert/strict";
import { test } from "node:test";
import { printLabels, type Printer } from "./code.ts";

const books = ["A1", "A2", "A3"].map((code) => ({ code, title: "x" }));

function busyPrinter(): Printer & { out: string[] } {
	let busy = false;
	const out: string[] = [];
	return {
		out,
		print: async (text) => {
			if (busy) throw new Error("busy");
			busy = true;
			await new Promise(setImmediate);
			out.push(text);
			busy = false;
		},
	};
}

test("every label comes out, in the order of the shelf", async () => {
	const printer = busyPrinter();
	await printLabels(printer, books);
	assert.deepEqual(printer.out, ["A1 x", "A2 x", "A3 x"]);
});

test("starting them all at once loses labels", async () => {
	const printer = busyPrinter();
	const results = await Promise.allSettled(books.map((b) => printer.print(b.code)));
	assert.deepEqual(results.map((r) => r.status), ["fulfilled", "rejected", "rejected"]);
});
