import assert from "node:assert/strict";
import { test } from "node:test";
import { doorText, type Ticket } from "./door.ts";

const tonight = { evening: "2026-03-13", time: "19:42" };

const ticketList = () =>
	new Map<string, Ticket>([
		["T-100", { code: "T-100", evening: "2026-03-13", seat: "C12" }],
		["T-200", { code: "T-200", evening: "2026-03-14", seat: "A1" }],
	]);

test("a guest with a ticket for another evening reads for which one it is", () => {
	assert.equal(doorText(ticketList(), "T-200", tonight), "This ticket is for 2026-03-14");
});

test("a guest who has been in before reads when that was", () => {
	const tickets = ticketList();
	assert.equal(doorText(tickets, "T-100", tonight), "Welcome, seat C12");
	assert.equal(doorText(tickets, "T-100", { evening: "2026-03-13", time: "20:55" }), "This ticket was scanned at 19:42");
	assert.equal(doorText(tickets, "T-100", { evening: "2026-03-13", time: "21:10" }), "This ticket was scanned at 19:42");
});

test("a code that is on no ticket is unknown", () => {
	assert.equal(doorText(ticketList(), "T-999", tonight), "We do not know this ticket");
});

test("a guest who came one evening too early gets in the next day", () => {
	const tickets = ticketList();
	doorText(tickets, "T-200", tonight);
	assert.equal(doorText(tickets, "T-200", { evening: "2026-03-14", time: "19:30" }), "Welcome, seat A1");
});

test("a ticket that was scanned at the other door is used", () => {
	const used: Ticket = { code: "T-300", evening: "2026-03-13", seat: "D4", scannedAt: "18:55" };
	assert.equal(doorText(new Map([["T-300", used]]), "T-300", tonight), "This ticket was scanned at 18:55");
	const tickets = ticketList();
	doorText(tickets, "T-100", tonight);
	doorText(tickets, "T-200", tonight);
	assert.deepEqual([tickets.get("T-100")?.scannedAt, tickets.get("T-200")?.scannedAt], ["19:42", undefined]);
});

test("a used ticket for another evening reads for which one it was", () => {
	const old: Ticket = { code: "T-050", evening: "2026-03-12", seat: "B7", scannedAt: "19:31" };
	assert.equal(doorText(new Map([["T-050", old]]), "T-050", tonight), "This ticket is for 2026-03-12");
});

test("a ticket list that cannot be read is not the guest's fault", () => {
	const broken = new Error("the ticket list is not there");
	const tickets = {
		get(): Ticket | undefined {
			throw broken;
		},
	};
	assert.throws(
		() => {
			const text = doorText(tickets, "T-100", tonight);
			assert.fail(`the list could not be read, and the guest reads: ${text}`);
		},
		(err) => {
			if (err !== broken) throw err;
			return true;
		},
	);
});
