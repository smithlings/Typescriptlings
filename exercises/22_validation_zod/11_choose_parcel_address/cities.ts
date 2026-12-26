import { Parcel } from "./parcel.ts";

/** How many parcels go to each city, for the vans. */
export function parcelsPerCity(calls: readonly unknown[]): Map<string, number> {
	const count = new Map<string, number>();
	for (const call of calls) {
		const { address } = Parcel.parse(call);
		const city = address.slice(address.lastIndexOf(",") + 1).trim();
		count.set(city, (count.get(city) ?? 0) + 1);
	}
	return count;
}
