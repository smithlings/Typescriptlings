// Wrong: the message holds the names of all fields, so nobody knows where to look
// Caught by: a wrong number, weight or name is refused, and the error says where it is
export interface Tracking {
	id: string;
	status: "in transit" | "out for delivery" | "delivered" | "other";
	expectedAt: Date | undefined;
	weightGrams: number;
	recipient: { name: string; phone: string | undefined };
	events: { at: Date; place: string }[];
}

function fail(place: string, wanted: string, value: unknown): never {
	throw new TypeError(`${place}: expected ${wanted}, got ${JSON.stringify(value)} (we read tracking_no, status, eta, weight_g, recipient.name and events)`);
}

function fields(value: unknown, place: string): Record<string, unknown> {
	if (typeof value !== "object" || value === null) fail(place, "an object", value);
	return value as Record<string, unknown>;
}

function text(value: unknown, place: string): string {
	return typeof value === "string" ? value : fail(place, "text", value);
}

function date(value: unknown, place: string): Date {
	const at = new Date(text(value, place));
	// new Date() turns 31 February into 3 March, so the text has to come back the same.
	const same = !Number.isNaN(at.getTime()) && at.toISOString().replace(".000Z", "Z") === value;
	return same ? at : fail(place, "a time such as 2026-03-02T18:20:00Z", value);
}

function grams(value: unknown, place: string): number {
	const digits = text(value, place);
	return /^\d+$/.test(digits) ? Number(digits) : fail(place, "digits", value);
}

function statusOf(name: string): Tracking["status"] {
	switch (name) {
		case "IN_TRANSIT":
			return "in transit";
		case "OUT_FOR_DELIVERY":
			return "out for delivery";
		case "DELIVERED":
			return "delivered";
		default:
			return "other";
	}
}

function eventsOf(value: unknown): Tracking["events"] {
	if (!Array.isArray(value)) return fail("events", "a list", value);
	return value.map((item: unknown, i) => {
		const event = fields(item, `events[${i}]`);
		return { at: date(event.at, `events[${i}].at`), place: text(event.place, `events[${i}].place`) };
	});
}

export function parseTracking(value: unknown): Tracking {
	const raw = fields(value, "answer");
	const recipient = fields(raw.recipient, "recipient");
	const { tracking_no: no, eta } = raw;
	const { phone } = recipient;
	return {
		id: Number.isInteger(no) ? String(no) : fail("tracking_no", "a whole number", no),
		status: statusOf(text(raw.status, "status")),
		expectedAt: eta === null ? undefined : date(eta, "eta"),
		weightGrams: grams(raw.weight_g, "weight_g"),
		recipient: {
			name: text(recipient.name, "recipient.name"),
			phone: phone === undefined || phone === null ? undefined : text(phone, "recipient.phone"),
		},
		events: eventsOf(raw.events),
	};
}
