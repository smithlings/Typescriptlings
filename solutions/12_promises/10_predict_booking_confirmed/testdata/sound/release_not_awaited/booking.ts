// Sound: does not wait until the ferry has taken the place back, so the customer hears of the refused card sooner. It relies on `release` never failing
// A ferry line sells places on its website. A booking takes three steps at three
// different companies: hold a place, charge the card, and send an SMS that says "you are
// booked". One after the other they took three seconds, so a colleague let them start
// together. The page is fast now, and all tests with a good card are green.
//
// Before you run anything, think about Mrs Lund. She books a place for Friday, and the
// bank refuses her card.
//
// Done when: `confirmBooking` books all of it or nothing.
// - It resolves with the number of the place once the place is held and the card is
//   charged, and one SMS goes out.
// - When the ferry is full or the card is refused, it rejects with the error of that step.
//   Then it is as if nobody had booked: no SMS, no money taken and no place held.
// - It does not matter which company answers first.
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
	// The place comes first, because it is the only step that can be undone.
	const place = await ferry.reserve(booking.trip);
	try {
		await bank.charge(booking.card, booking.cents);
	} catch (error) {
		void ferry.release(place);
		throw error;
	}
	await sms.send(booking.phone, `You are booked: ${booking.trip}`);
	return place;
}
