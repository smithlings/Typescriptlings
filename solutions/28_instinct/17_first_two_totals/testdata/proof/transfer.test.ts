import assert from "node:assert/strict";
import { test } from "node:test";

interface Order {
	id: number;
	cents: number;
}

/** The shop: 500 orders a page, as its API answers. */
function shopWith(orders: Order[]) {
	return (from: number) => ({ orders: orders.slice(from, from + 500), next: from + 500 < orders.length ? from + 500 : undefined });
}

const day = (count: number): Order[] => Array.from({ length: count }, (_, id) => ({ id, cents: 1_800 }));

test("a transfer that reads one page is right up to 500 orders", () => {
	for (const [count, copied] of [
		[499, 499],
		[500, 500],
		[541, 500],
	] as const) {
		assert.equal(shopWith(day(count))(0).orders.length, copied);
	}
});

test("running it again adds every order a second time", () => {
	const books: Order[] = [];
	for (let run = 0; run < 2; run++) for (const order of shopWith(day(100))(0).orders) books.push(order);
	assert.equal(books.length, 200);
});

test("the numbers of the message, the table and check e agree", () => {
	const cents = (euros: number) => Math.round(euros * 100);
	assert.equal(cents(86_412.7) - cents(85_730.35), cents(682.35));
	assert.equal(cents(9_904.6) - cents(9_222.25), cents(682.35));
	// The transfer copies 500 orders of the 28th again and leaves out the same 41.
	assert.equal(2 * cents(85_730.35), cents(171_460.7));
	assert.ok(5_214 * 0.5 < cents(682.35), "half a cent for each order is 26 euros");
});
