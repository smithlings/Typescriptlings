// Wrong: marks the ticket before it looks at the evening, so the guest cannot get in the next day
// Caught by: a guest who came one evening too early gets in the next day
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
	const before = ticket.scannedAt;
	ticket.scannedAt ??= now.time;
	if (ticket.evening !== now.evening) return { ok: false, refusal: { reason: "evening", evening: ticket.evening } };
	if (before !== undefined) return { ok: false, refusal: { reason: "used", at: before } };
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
