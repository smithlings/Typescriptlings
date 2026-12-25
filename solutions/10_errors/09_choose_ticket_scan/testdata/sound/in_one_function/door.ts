// Sound: the check returns the text for the screen. Shorter, and enough until a second place needs the reasons
export interface Ticket {
	code: string;
	evening: string;
	seat: string;
	scannedAt?: string;
}
export interface TicketList {
	get(code: string): Ticket | undefined;
}
export interface Now {
	evening: string;
	time: string;
}
export function doorText(tickets: TicketList, code: string, now: Now): string {
	const ticket = tickets.get(code);
	if (ticket === undefined) return "We do not know this ticket";
	if (ticket.evening !== now.evening) return `This ticket is for ${ticket.evening}`;
	if (ticket.scannedAt !== undefined) return `This ticket was scanned at ${ticket.scannedAt}`;
	ticket.scannedAt = now.time;
	return `Welcome, seat ${ticket.seat}`;
}
