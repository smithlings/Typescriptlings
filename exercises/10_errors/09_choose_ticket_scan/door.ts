// I AM NOT DONE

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

function letIn(tickets: TicketList, code: string, now: Now): Ticket | undefined {
	const ticket = tickets.get(code);
	if (ticket === undefined || ticket.evening !== now.evening || ticket.scannedAt !== undefined) return undefined;
	ticket.scannedAt = now.time;
	return ticket;
}

export function doorText(tickets: TicketList, code: string, now: Now): string {
	const ticket = letIn(tickets, code, now);
	return ticket === undefined ? "We do not know this ticket" : `Welcome, seat ${ticket.seat}`;
}
