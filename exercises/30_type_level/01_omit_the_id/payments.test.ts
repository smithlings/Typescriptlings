import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { batchOf, create } from "./payments.ts";

const head = 'import { type Batch, create, type New, type Payment } from "./payments.ts";\n';

const card = { kind: "card", cents: 1800, cardNumber: "4111" } as const;
const voucher = { kind: "voucher", cents: 500, code: "XMAS" } as const;

test("a new payment gets its id", () => {
	assert.deepEqual(create(card, "p1"), { kind: "card", id: "p1", cents: 1800, cardNumber: "4111" });
	assert.deepEqual(create(voucher, "p2"), { kind: "voucher", id: "p2", cents: 500, code: "XMAS" });
});

test("an old id does not win over the new one", () => {
	const old = { ...card, id: "from last year" };
	assert.equal(create(old, "p9").id, "p9");
});

test("a new payment needs the fields of its own shape", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}create({ kind: "card", cents: 1800 }, "p1");`, at: 'create({ kind: "card"', says: ["cardNumber"] },
		{ refuses: `${head}create({ kind: "voucher", cents: 500, iban: "DE02" }, "p2");`, at: 'create({ kind: "voucher"' },
		{ accepts: `${head}create({ kind: "transfer", cents: 900, iban: "DE02" }, "p3");` },
		{ accepts: `${head}create({ kind: "transfer", cents: 900, iban: "DE02", note: "two seats" }, "p3");` },
	]));

test("a new payment has no id yet", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}export const card: New<Payment> = { kind: "card", id: "p1", cents: 1, cardNumber: "4111" };`, at: 'id: "p1"' },
	]));

test("New works for a type that this file has never seen", () => {
	const cash = `${head}type More = Payment | { kind: "cash"; id: string; cents: number; drawer: number };\n`;
	const guest = `${head}type Guest = { id: string; name: string; seat?: number };\n`;
	return assertCallers(import.meta.dirname, [
		{ accepts: `${cash}export const paid: New<More> = { kind: "cash", cents: 700, drawer: 2 };` },
		{ refuses: `${cash}export const paid: New<More> = { kind: "cash", cents: 700 };`, at: "paid", says: ["drawer"] },
		{ accepts: `${guest}export const guest: New<Guest> = { name: "Ida" };` },
		{ refuses: `${guest}export const guest: New<Guest> = { seat: 4 };`, at: "guest:", says: ["name"] },
	]);
});

test("a batch holds different shapes, and only things with an id", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const mix = (card: Payment, code: Payment): Batch<Payment> => ({ items: [card, code], cents: 0 });` },
		{
			accepts: `${head}export const numbers = (batch: Batch<Payment>): string[] =>
	batch.items.flatMap((item) => (item.kind === "card" ? [item.cardNumber] : []));`,
			why: "The bank needs the card number of each card payment in the batch.",
		},
		{
			accepts: `${head}export const guests: Batch<{ id: string; name: string }> = { items: [{ id: "g1", name: "Ida" }], cents: 0 };`,
			why: "A guest has an id too.",
		},
		{ refuses: `${head}export const names: Batch<{ name: string }> = { items: [{ name: "Ida" }], cents: 0 };`, at: "names" },
	]));

test("the batch adds up the cents of all kinds", () => {
	const payments = [create(card, "p1"), create(voucher, "p2")];
	assert.deepEqual(batchOf(payments), { items: payments, cents: 2300 });
	assert.deepEqual(batchOf([]), { items: [], cents: 0 }, "an evening without payments");
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, { why: "a payment without its card number went out that way" }));
