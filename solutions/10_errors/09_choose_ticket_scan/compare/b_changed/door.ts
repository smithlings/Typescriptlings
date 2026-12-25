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

/** The ticket is not good for tonight. The message is for the guest. */
class TicketError extends Error {
	override name = "TicketError";
}

function letIn(tickets: TicketList, code: string, now: Now): Ticket {
	const ticket = tickets.get(code);
	if (ticket === undefined) throw new TicketError("We do not know this ticket");
	if (ticket.evening !== now.evening) throw new TicketError(`This ticket is for ${ticket.evening}`);
	if (ticket.scannedAt !== undefined) throw new TicketError(`This ticket was scanned at ${ticket.scannedAt}`);
	ticket.scannedAt = now.time;
	return ticket;
}

export function doorText(tickets: TicketList, code: string, now: Now): string {
	try {
		return `Welcome, seat ${letIn(tickets, code, now).seat}`;
	} catch (err) {
		if (err instanceof TicketError) return err.message;
		throw err;
	}
}

export function groupText(tickets: TicketList, codes: readonly string[], now: Now): string[] {
	const refused: string[] = [];
	for (const code of codes) {
		try {
			letIn(tickets, code, now);
		} catch (err) {
			if (!(err instanceof TicketError)) throw err;
			refused.push(`${code}: ${err.message}`);
		}
	}
	return [...refused, `${codes.length - refused.length} of ${codes.length} may go in`];
}
