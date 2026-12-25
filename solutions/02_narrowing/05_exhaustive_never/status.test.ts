import assert from "node:assert/strict";
import { test } from "node:test";
import { compilesWith } from "../../../runner/grade.ts";
import { label, type OrderStatus } from "./status.ts";

test("every status has a label", () => {
	assert.equal(label("pending"), "Awaiting payment");
	assert.equal(label("paid"), "Preparing your order");
	assert.equal(label("shipped"), "On its way");
	assert.equal(label("refunded"), "Refunded");
});

test("a status the switch does not know gets no made-up label", () => {
	let got: unknown;
	try {
		got = label("lost" as OrderStatus);
	} catch {
		got = undefined;
	}
	assert.ok(
		got === undefined || got === "lost",
		`a "lost" order was labelled "${got}", so the next status someone adds is labelled that too`,
	);
});

test("a status that is added to the union does not compile until it has a label", async () => {
	const compiles = await compilesWith(
		import.meta.dirname,
		"status.ts",
		/export type OrderStatus =\s*\|?/,
		'export type OrderStatus = "lost" |',
	);
	assert.equal(
		compiles,
		false,
		'"lost" was added to OrderStatus, and the compiler said nothing. A check that accepts every type, as any does, accepts a forgotten status too',
	);
});
