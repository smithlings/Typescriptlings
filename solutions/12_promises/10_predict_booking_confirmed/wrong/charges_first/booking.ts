// Wrong: the card is charged before anyone knows whether there is a place
// Caught by: a full ferry: no money is taken, and nobody reads that they are booked
export interface Booking {
	trip: string;
	phone: string;
	card: string;
	cents: number;
}

export interface Deps {
	ferry: {
		/** Holds a place and gives its number. Rejects when the ferry is full. */
		reserve(trip: string): Promise<string>;
		/** Gives a place back. Always works. */
		release(place: string): Promise<void>;
	};
	bank: {
		/** Rejects when the card is refused. Money that was taken cannot be given back here. */
		charge(card: string, cents: number): Promise<void>;
	};
	sms: {
		/** The SMS service takes every text. */
		send(phone: string, text: string): Promise<void>;
	};
}

/** Books one place on a trip, and gives its number. */
export async function confirmBooking({ ferry, bank, sms }: Deps, booking: Booking): Promise<string> {
	await bank.charge(booking.card, booking.cents);
	const place = await ferry.reserve(booking.trip);
	await sms.send(booking.phone, `You are booked: ${booking.trip}`);
	return place;
}
