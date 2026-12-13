// Code that talks to the outside world (email, payments, another service)
// takes that dependency as a parameter. The test passes a fake and checks
// what the code asked it to do. mock.fn from node:test records every call:
//
//	const send = mock.fn(async (_to: string, _subject: string) => {});
//	await remindOverdue(invoices, { send }, now);
//	assert.deepEqual(send.mock.calls.map((c) => c.arguments), [["ada@example.com", "..."]]);
//
// The fake can also fail on purpose: mock.fn(async () => { throw new Error("smtp down") }).
// Prefer a hand-written fake or mock.fn over mocking a module's imports: the
// parameter makes the dependency visible, and the test cannot drift from it.
//
// TODO:
//  1. Test who gets a reminder: overdue, paid, due later, and due exactly
//     now. Check the address and subject of each send.
//  2. Test that a failed send rejects remindOverdue.
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { type Invoice, remindOverdue } from "./reminders.ts";

const NOW = 10_000;

function invoice(id: string, dueAt: number, paid = false): Invoice {
	return { id, email: `${id}@example.com`, dueAt, paid };
}

test("no invoices means no reminders", async () => {
	const send = mock.fn(async (_to: string, _subject: string) => {});
	assert.deepEqual(await remindOverdue([], { send }, NOW), []);
	assert.equal(send.mock.callCount(), 0);
});

test("only unpaid invoices past their due time are reminded", async () => {
	const send = mock.fn(async (_to: string, _subject: string) => {});
	const invoices = [invoice("late", NOW - 1), invoice("paid", NOW - 1, true), invoice("later", NOW + 1), invoice("today", NOW)];
	assert.deepEqual(await remindOverdue(invoices, { send }, NOW), ["late"]);
	assert.deepEqual(
		send.mock.calls.map((c) => c.arguments),
		[["late@example.com", "Invoice late is overdue"]],
	);
});

test("a failed send rejects the call", async () => {
	const send = mock.fn(async (_to: string, _subject: string) => {
		throw new Error("smtp down");
	});
	await assert.rejects(remindOverdue([invoice("late", NOW - 1)], { send }, NOW), /smtp down/);
});
