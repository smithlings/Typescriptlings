// Wrong: a note that was taken back is left out, so the portal keeps it
// Caught by: a note that was taken back is null, and an empty one is empty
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
	const day = booking.arrival.toTemporalInstant().toZonedDateTimeISO("Europe/Rome").toPlainDate();
	return JSON.stringify({
		reference: booking.id,
		guest_name: booking.guestName,
		arrival_day: day.toString(),
		nights: booking.nights,
		price: (booking.priceCents / 100).toFixed(2),
		extras: Array.from(booking.extras, ([code, quantity]) => ({ code, quantity })),
		// JSON leaves out a field that is undefined, and keeps one that is null.
		note: booking.note ?? undefined,
	});
}
