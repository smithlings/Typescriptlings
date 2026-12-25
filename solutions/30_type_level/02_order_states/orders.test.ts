import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { type Cart, place, type Row, readOrder, send, Till } from "./orders.ts";

const head = `import { type Cart, type Order, type Paid, type Placed, place, type Sent, send, type Till } from "./orders.ts";
declare const cart: Cart, placed: Placed, paid: Paid, sent: Sent, order: Order, till: Till;
`;
const cart: Cart = { id: "o1", cents: 1250, state: "cart" };

test("an order goes through all four states", () => {
	const paid = new Till((id, cents) => `${id} for ${cents}`).pay(place(cart, "Mill Lane 3"));
	const sent = send(paid, "TRK-9");
	assert.equal(paid.state, "paid");
	assert.deepEqual(sent, {
		id: "o1",
		cents: 1250,
		state: "sent",
		address: "Mill Lane 3",
		receipt: "o1 for 1250",
		tracking: "TRK-9",
	});
});

test("each step takes only an order in the state before", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}send(till.pay(place(cart, "Mill Lane 3")), "TRK-9");` },
		{ refuses: `${head}send(cart, "TRK-9");`, at: "send(cart" },
		{ refuses: `${head}send(placed, "TRK-9");`, at: "send(placed" },
		{ refuses: `${head}send(sent, "TRK-9");`, at: "send(sent" },
		{ refuses: `${head}till.pay(cart);`, at: "till.pay(cart)" },
		{ refuses: `${head}till.pay(paid);`, at: "till.pay(paid)" },
		{ refuses: `${head}place(placed, "Mill Lane 3");`, at: "place(placed" },
	]));

test("each state has its own fields", () =>
	assertCallers(import.meta.dirname, [
		{
			accepts: `${head}export const texts: string[] = [placed.address, paid.address, paid.receipt, sent.address, sent.receipt, sent.tracking];`,
		},
		{ refuses: `${head}export const street = cart.address;`, at: "cart.address" },
		{ refuses: `${head}export const parcel = placed.tracking;`, at: "placed.tracking" },
		{ refuses: `${head}export const code = paid.tracking;`, at: "paid.tracking" },
		{ refuses: `${head}export const number = placed.receipt;`, at: "placed.receipt" },
	]));

test("an order can be sent after a look at its state, and not before", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}send(order, "TRK-9");`, at: "send(order" },
		{ accepts: `${head}if (order.state === "paid") send(order, "TRK-9");` },
		{ refuses: `${head}if (order.state === "placed") send(order, "TRK-9");`, at: "send(order" },
	]));

const row: Row = { id: "o7", cents: 900, state: "cart", address: null, receipt: null, tracking: null };

test("a row becomes an order in its state", () => {
	const all = { address: "Mill Lane 3", receipt: "R-1", tracking: "TRK-9" };
	const base = { id: "o7", cents: 900 };
	assert.deepEqual(readOrder(row), { ...base, state: "cart" });
	assert.deepEqual(readOrder({ ...row, state: "placed", address: all.address }), { ...base, state: "placed", address: all.address });
	assert.deepEqual(readOrder({ ...row, ...all, state: "paid", tracking: null }), {
		...base,
		state: "paid",
		address: all.address,
		receipt: all.receipt,
	});
	assert.deepEqual(readOrder({ ...row, ...all, state: "sent" }), { ...base, ...all, state: "sent" });
});

test("a row that does not fit its state is refused", () => {
	const sent = { ...row, state: "sent", address: "Mill Lane 3", receipt: "R-1", tracking: "TRK-9" };
	const rows: Row[] = [
		{ ...sent, address: null },
		{ ...sent, receipt: null },
		{ ...sent, tracking: null },
		{ ...row, state: "placed" },
		{ ...row, state: "paid", address: "Mill Lane 3" },
		{ ...row, state: "paid", receipt: "R-1" },
		{ ...row, state: "lost" },
		{ ...row, state: "" },
		{ ...sent, state: "lost" },
	];
	for (const bad of rows) assert.throws(() => readOrder(bad), /o7/, `accepted ${JSON.stringify(bad)}`);
});

test("the money for an order is taken once", () => {
	const charged: string[] = [];
	const till = new Till((id) => `receipt ${charged.push(id)}`);
	const placed = place(cart, "Mill Lane 3");
	till.pay(placed);
	assert.throws(() => till.pay(placed), Error);
	assert.throws(() => till.pay({ ...placed }), Error);
	till.pay({ ...placed, id: "o2" });
	assert.throws(() => till.pay(placed), Error, "o1 was charged again after another order");
	assert.deepEqual(charged, ["o1", "o2"]);
});

test("an order can be paid later if the charge failed", () => {
	let online = false;
	const till = new Till(() => {
		if (!online) throw new Error("the bank does not answer");
		return "R-1";
	});
	const placed = place(cart, "Mill Lane 3");
	assert.throws(() => till.pay(placed), /the bank does not answer/);
	online = true;
	assert.equal(till.pay(placed).receipt, "R-1");
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, { why: "parcels leave the shop on the word of these types" }));
