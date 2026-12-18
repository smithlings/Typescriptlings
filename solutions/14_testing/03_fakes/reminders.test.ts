// Code that talks to the outside world (email, payments, another service)
// takes that dependency as a parameter, so a test can pass a fake and check
// what the code asked it to do. Without one, a test can only see the return
// value, and a mailer that sent the wrong text to the wrong person looks
// fine. mock.fn from node:test records every call:
//
//	const charge = mock.fn(async (_cents: number) => {});
//	await checkout(cart, { charge });
//	assert.deepEqual(charge.mock.calls.map((c) => c.arguments), [[4500]]);
//
// A fake can also fail on purpose: mock.fn(async () => { throw new Error("down") }).
//
// Done when: your tests of `remindOverdue` (with `Invoice` values you build)
// pin who gets a reminder (paid, not due yet, due exactly now, overdue), the
// address and subject of each send, and that a failed send rejects the call.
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
