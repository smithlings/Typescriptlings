// The scanner at the door of a theatre. A guest holds up a ticket, and the
// screen says "Welcome, seat C12" or why the guest cannot go in. The people at
// the door cannot see more than that screen.
//
// On Friday they sent twelve guests to the ticket office because "We do not know
// this ticket". Nine had come on the wrong evening, and three had already been
// in the hall and only went out for some air.
//
// This is a judging exercise. You decide how the check tells the screen what it
// found. Once the tests pass, the runner shows you two designs and asks which
// you would rather change.
//
// Done when: `doorText` returns the text for the screen, and:
//  - it is one of "Welcome, seat C12", "We do not know this ticket", "This ticket
//    was scanned at 19:42" and "This ticket is for 2026-03-14".
//  - a ticket for another evening gives the text with that evening, also when it has
//    been scanned before.
//  - `scannedAt` of the `Ticket` gets the time when a guest is let in, and only then. In
//    the list it can be set already: the scanner at the other door uses the same list.
//  - when the `TicketList` itself fails, `doorText` fails with the same error.
export interface Ticket {
	code: string;
	evening: string;
	seat: string;
	/** The time when the guest was let in, or undefined. */
	scannedAt?: string;
}

export interface TicketList {
	get(code: string): Ticket | undefined;
}

export interface Now {
	evening: string;
	time: string;
}

type Refusal = { reason: "unknown" } | { reason: "evening"; evening: string } | { reason: "used"; at: string };
type Scan = { ok: true; ticket: Ticket } | { ok: false; refusal: Refusal };

function letIn(tickets: TicketList, code: string, now: Now): Scan {
	const ticket = tickets.get(code);
	if (ticket === undefined) return { ok: false, refusal: { reason: "unknown" } };
	if (ticket.evening !== now.evening) return { ok: false, refusal: { reason: "evening", evening: ticket.evening } };
	if (ticket.scannedAt !== undefined) return { ok: false, refusal: { reason: "used", at: ticket.scannedAt } };
	ticket.scannedAt = now.time;
	return { ok: true, ticket };
}

function refusalText(refusal: Refusal): string {
	switch (refusal.reason) {
		case "unknown":
			return "We do not know this ticket";
		case "evening":
			return `This ticket is for ${refusal.evening}`;
		case "used":
			return `This ticket was scanned at ${refusal.at}`;
	}
}

export function doorText(tickets: TicketList, code: string, now: Now): string {
	const scan = letIn(tickets, code, now);
	return scan.ok ? `Welcome, seat ${scan.ticket.seat}` : refusalText(scan.refusal);
}
