import { Parcel } from "./parcel.ts";

/** What the printer puts on a parcel. */
export function label(call: unknown): string {
	const { name, address } = Parcel.parse(call);
	const comma = address.lastIndexOf(",");
	return [name, address.slice(0, comma).trim(), address.slice(comma + 1).trim()].join("\n");
}
