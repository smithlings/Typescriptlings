// Sound: `Intl` gives the day and the digits of the cents give the price. It also runs where `Temporal` does not exist yet
export interface Booking {
	id: string;
	guestName: string;
	/** The moment at which the guests want to arrive. */
	arrival: Date;
	nights: number;
	/** Whole cents, never below 0. */
	priceCents: number;
	/** How many of each extra, by its code. */
	extras: Map<string, number>;
	/** Undefined if the guest said nothing about it, null if the guest took the note back. */
	note: string | null | undefined;
	/** For the people at the gate. Guests must never read it. */
	staffRemark: string;
}

export function toRequestBody(booking: Booking): string {
	const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(booking.arrival);
	return JSON.stringify({
		reference: booking.id,
		guest_name: booking.guestName,
		arrival_day: day,
		nights: booking.nights,
		price: String(booking.priceCents).padStart(3, "0").replace(/(..)$/, ".$1"),
		extras: Array.from(booking.extras, ([code, quantity]) => ({ code, quantity })),
		// JSON leaves out a field that is undefined, and keeps one that is null.
		note: booking.note,
	});
}
