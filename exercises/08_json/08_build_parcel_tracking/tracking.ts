// I AM NOT DONE

// A shop asks a parcel carrier where a parcel is. CARRIER.md describes the
// answer: other names, times and weights as text, fields that may be empty.
// The rest of the shop's program wants a `Tracking` and knows nothing about
// the carrier.
//
// Now and then the carrier changes its answer and tells nobody. The shop then
// wants an error that says where to look, and not a page that says "Invalid
// Date" or a parcel that weighs nothing.
//
// In a pattern (06_objects_classes/04) `[0-9]` stands for a digit.
// `date.toISOString()` writes a date as "2026-03-02T18:20:00.000Z".
//
// Done when: `parseTracking` returns a `Tracking` for each answer that
// CARRIER.md allows, and:
//  - a status that is not in the list of CARRIER.md becomes "other".
//  - for any other answer it throws an error, also for a day that is not in the
//    calendar. The message names the place of the wrong field in the carrier's
//    words, such as "weight_g", "recipient.name" or "events[1].at", and no other
//    field.
//  - `Tracking` stays as it is.
export interface Tracking {
	id: string;
	status: "in transit" | "out for delivery" | "delivered" | "other";
	expectedAt: Date | undefined;
	weightGrams: number;
	recipient: { name: string; phone: string | undefined };
	events: { at: Date; place: string }[];
}

export function parseTracking(value: unknown): Tracking {
	return value as Tracking;
}
