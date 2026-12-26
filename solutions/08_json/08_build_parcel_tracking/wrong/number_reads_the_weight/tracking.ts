// Wrong: Number() reads more than digits: "1e3" is 1000 g and "0x10" is 16 g
// Caught by: a wrong number, weight or name is refused, and the error says where it is
/** Number() reads more than digits: "1e3" is 1000 g, "0x10" is 16 g, "+5" and " 90 " pass as well. */
export interface Tracking {
	id: string;
	status: "in transit" | "out for delivery" | "delivered" | "other";
	expectedAt: Date | undefined;
	weightGrams: number;
	recipient: { name: string; phone: string | undefined };
	events: { at: Date; place: string }[];
}
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, place: string): string => {
	if (typeof v !== "string") throw new Error(`${place} is no text`);
	return v;
};
const STATUS = new Map<string, Tracking["status"]>([["IN_TRANSIT", "in transit"], ["OUT_FOR_DELIVERY", "out for delivery"], ["DELIVERED", "delivered"]]);
export function parseTracking(value: unknown): Tracking {
	if (!isObject(value)) throw new Error("no parcel");
	const { tracking_no, status, eta, weight_g, recipient, events } = value;
	if (typeof tracking_no !== "number" || !Number.isInteger(tracking_no)) throw new Error("tracking_no is no whole number");
	if (!isObject(recipient)) throw new Error("recipient is no object");
	if (!Array.isArray(events)) throw new Error("events is no list");
	return {
		id: String(tracking_no),
		status: STATUS.get(text(status, "status")) ?? "other",
		expectedAt: eta === null ? undefined : time(eta, "eta"),
		weightGrams: grams(weight_g),
		recipient: { name: text(recipient.name, "recipient.name"), phone: recipient.phone == null ? undefined : text(recipient.phone, "recipient.phone") },
		events: events.map((e: unknown, i) => {
			if (!isObject(e)) throw new Error(`events[${i}] is no object`);
			return { at: time(e.at, `events[${i}].at`), place: text(e.place, `events[${i}].place`) };
		}),
	};
}
function grams(v: unknown): number {
	const n = Number(text(v, "weight_g"));
	if (text(v, "weight_g").trim() === "" || !Number.isInteger(n) || n < 0) throw new Error("weight_g is no weight");
	return n;
}
function time(v: unknown, place: string): Date {
	const t = text(v, place);
	const date = new Date(t);
	if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(t) || Number.isNaN(date.getTime()) || date.toISOString() !== t.replace("Z", ".000Z")) throw new Error(`${place} is no time`);
	return date;
}
