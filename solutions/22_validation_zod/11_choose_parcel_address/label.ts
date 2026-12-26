import { readParcel } from "./parcel.ts";

/** What the printer puts on a parcel. */
export function label(call: unknown): string {
	const { name, street, city } = readParcel(call);
	return [name, street, city].join("\n");
}
