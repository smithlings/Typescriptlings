import assert from "node:assert/strict";
import { test } from "node:test";
import { readProto } from "../_kit/proto.ts";
import { CONTRACT, OLD_CONTRACT, type Sale, ticketFields } from "./ticket.ts";

const SALE: Sale = { id: "T-81", place: "row 4, seat 12", cents: 1250, gate: "B" };

/** What an app with this contract reads in the bytes of a ticket. */
function readTicket(contract: string, bytes: Uint8Array): Record<string, unknown> {
	const proto = readProto(contract);
	try {
		return proto.read("Ticket", bytes);
	} catch (err) {
		const app = contract === OLD_CONTRACT ? "old" : "new";
		return assert.fail(
			`the ${app} app cannot read the ticket at all, because a number has a type now that is written differently: ${String(err)}`,
		);
	}
}

const received = (contract: string, sale: Sale = SALE) => readTicket(contract, readProto(CONTRACT).write("Ticket", ticketFields(sale)));

test("the new app gets the new fields", () => {
	const { id, place, price_cents, gate } = received(CONTRACT);
	assert.deepEqual({ id, place, price_cents, gate }, { id: "T-81", place: "row 4, seat 12", price_cents: 1250, gate: "B" });
	assert.ok(!("holder" in received(CONTRACT)), "the new contract has no holder");
});

test("the old app can still read a ticket", () => {
	const { id, seat } = received(OLD_CONTRACT);
	assert.deepEqual({ id, seat }, { id: "T-81", seat: "row 4, seat 12" });
});

test("the old app does not take the gate for the holder", () => {
	assert.equal(received(OLD_CONTRACT).holder, "", "the new server sends no holder, and the old app shows what it finds under the number 4");
});

test("the old app still shows the price in euros", () => {
	assert.equal(received(OLD_CONTRACT).price, 12.5, "the ticket costs 12.50 euros, and the old app reads the number 3");
});

test("a ticket without a gate", () => {
	assert.equal(
		received(CONTRACT, { ...SALE, gate: undefined }).gate,
		undefined,
		"this ticket has no gate, and an empty text is not the same",
	);
});

test("the new app reads a ticket that the old server wrote", () => {
	const bytes = readProto(OLD_CONTRACT).write("Ticket", { id: "T-7", seat: "box 2", price: 80, holder: "Ada Lovelace" });
	const { id, place, price_cents, gate } = readTicket(CONTRACT, bytes);
	assert.deepEqual(
		{ id, place, price_cents, gate },
		{ id: "T-7", place: "box 2", price_cents: 0, gate: undefined },
		"the old server knows no cents and no gate, and wrote a holder",
	);
});

test("next year nobody gives the holder's number to something else", () => {
	const withField = (field: string) => () => readProto(CONTRACT.replace(/\bmessage Ticket\s*\{/, `$&\n  ${field}`));
	assert.throws(
		withField("string phone = 4;"),
		/4/,
		"a new field `string phone = 4;` was accepted, and old apps would show it as the holder",
	);
	assert.throws(withField("string holder = 99;"), /holder/, "a new field with the name `holder` was accepted");
	assert.doesNotThrow(withField("string phone = 99;"), "a new field with a new number has to be possible");
});
