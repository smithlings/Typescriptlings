// Wrong: each door remembers its own scans and does not look at scannedAt
// Caught by: a ticket that was scanned at the other door is used
export interface Ticket { code: string; evening: string; seat: string; scannedAt?: string }
export interface TicketList { get(code: string): Ticket | undefined }
export interface Now { evening: string; time: string }
const seen = new WeakMap<Ticket, string>();
export function doorText(tickets: TicketList, code: string, now: Now): string {
	const ticket = tickets.get(code);
	if (ticket === undefined) return "We do not know this ticket";
	if (ticket.evening !== now.evening) return `This ticket is for ${ticket.evening}`;
	const before = seen.get(ticket);
	if (before !== undefined) return `This ticket was scanned at ${before}`;
	seen.set(ticket, now.time);
	ticket.scannedAt = now.time;
	return `Welcome, seat ${ticket.seat}`;
}
