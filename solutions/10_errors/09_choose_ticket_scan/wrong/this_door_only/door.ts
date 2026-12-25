// Wrong: remembers the scans in the module, so a guest gets in once at each door
// Caught by: a ticket that was scanned at the other door is used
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

const seen = new WeakMap<Ticket, string>();

function letIn(tickets: TicketList, code: string, now: Now): Scan {
	const ticket = tickets.get(code);
	if (ticket === undefined) return { ok: false, refusal: { reason: "unknown" } };
	if (ticket.evening !== now.evening) return { ok: false, refusal: { reason: "evening", evening: ticket.evening } };
	const at = seen.get(ticket);
	if (at !== undefined) return { ok: false, refusal: { reason: "used", at } };
	seen.set(ticket, now.time);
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
