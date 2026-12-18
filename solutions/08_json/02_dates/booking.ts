// JSON has no date type, yet data holding dates goes through JSON all the
// time: API responses, caches, files. Know what a Date is after a round trip
// before trusting the type written on the result.
//
//	const sent = JSON.stringify({ at: new Date(0) });
//
// Building a Date from bad text does not throw: new Date("soon") is a Date
// whose getTime() is NaN.
//
// Done when: `fromJSON` returns a `Booking` whose startsAt is a real Date, and
// throws an error mentioning "invalid startsAt" when it is not a date.
export interface Booking {
	room: string;
	startsAt: Date;
}

export function fromJSON(text: string): Booking {
	const raw = JSON.parse(text) as { room: string; startsAt: string };
	const startsAt = new Date(raw.startsAt);
	if (Number.isNaN(startsAt.getTime())) throw new Error(`booking has an invalid startsAt: ${raw.startsAt}`);
	return { room: raw.room, startsAt };
}
