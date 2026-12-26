// Wrong: works out summer time from the month, and the clocks change on a Sunday
// Caught by: the arrival is the day at the campsite, on any computer
export interface Booking {
	id: string;
	guestName: string;
	/** The moment at which the guests want to arrive. */
	arrival: Date;
	nights: number;
	priceCents: number;
	/** How many of each extra, by its code. */
	extras: Map<string, number>;
	/** Undefined if the guest said nothing about it, null if the guest took the note back. */
	note: string | null | undefined;
	/** For the people at the gate. Guests must never read it. */
	staffRemark: string;
}

export function toRequestBody(booking: Booking): string {
	const month = booking.arrival.getUTCMonth();
	const hours = month >= 3 && month <= 9 ? 2 : 1;
	const day = new Date(booking.arrival.getTime() + hours * 3_600_000).toISOString().slice(0, 10);
	return JSON.stringify({
		reference: booking.id,
		guest_name: booking.guestName,
		arrival_day: day,
		nights: booking.nights,
		price: (booking.priceCents / 100).toFixed(2),
		extras: Array.from(booking.extras, ([code, quantity]) => ({ code, quantity })),
		// JSON leaves out a field that is undefined, and keeps one that is null.
		note: booking.note,
	});
}
