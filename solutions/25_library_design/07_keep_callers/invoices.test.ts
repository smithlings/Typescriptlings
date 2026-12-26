import assert from "node:assert/strict";
import { test } from "node:test";
import { listInvoices } from "./invoices.ts";

const ids = (list: { id: string }[]) => list.map((invoice) => invoice.id);

test("a version 1 call with only a customer id still compiles and lists everything", () => {
	assert.deepEqual(ids(listInvoices("cus_1")), ["in_1", "in_2", "in_4"]);
});

test("a version 1 call with the old status option still filters", () => {
	assert.deepEqual(ids(listInvoices("cus_1", { status: "open" })), ["in_2"]);
});

test("the version 2 state and limit options work", () => {
	assert.deepEqual(ids(listInvoices("cus_1", { state: "open" })), ["in_2"]);
	assert.deepEqual(ids(listInvoices("cus_1", { limit: 2 })), ["in_1", "in_2"]);
});

test("calls that were never valid are still type errors", () => {
	assert.throws(() => {
		// @ts-expect-error A customer id is still required.
		listInvoices();
		// @ts-expect-error A state outside the union is still refused.
		listInvoices("cus_1", { state: "void" });
		// @ts-expect-error A limit is a number, not a string.
		listInvoices("cus_1", { limit: "10" });
		throw new Error("ran");
	}, /ran/);
});
