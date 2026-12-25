import { Parcel } from "./parcel.ts";

/** What the printer puts on a parcel. */
export function label(call: unknown): string {
	const { name, address } = Parcel.parse(call);
	return [name, address.street, address.city].join("\n");
}
