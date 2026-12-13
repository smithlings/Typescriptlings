// JSON has no date type. JSON.stringify turns a Date into an ISO string, and
// JSON.parse leaves it a string, so a round trip quietly changes the type. A
// cast (as Booking) hides it until someone calls .getTime() on a string.
//
// Convert explicitly when you read, and fail when the text is not a date:
//
//	const at = new Date(text);
//	if (Number.isNaN(at.getTime())) throw new Error(`bad date: ${text}`);
//
// TODO:
//  1. Turn startsAt back into a Date, and throw on an invalid one.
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
