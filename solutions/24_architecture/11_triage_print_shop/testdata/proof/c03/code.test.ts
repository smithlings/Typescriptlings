import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { test } from "node:test";
import { countPages } from "./code.ts";

test("one printer for the whole server keeps every listener", () => {
	const printer = new EventEmitter();
	const views = [countPages(printer), countPages(printer), countPages(printer)];
	printer.emit("page");
	assert.equal(printer.listenerCount("page"), 3);
	assert.deepEqual(
		views.map((v) => v.pages),
		[1, 1, 1],
	);
});

test("a printer for each view has one listener, and both go together", () => {
	const printers = [new EventEmitter(), new EventEmitter()];
	for (const printer of printers) countPages(printer);
	assert.deepEqual(
		printers.map((p) => p.listenerCount("page")),
		[1, 1],
	);
});
