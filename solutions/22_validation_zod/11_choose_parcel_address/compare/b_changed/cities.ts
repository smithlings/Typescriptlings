import { Parcel } from "./parcel.ts";

/** How many parcels go to each city, for the vans. */
export function parcelsPerCity(calls: readonly unknown[]): Map<string, number> {
	const count = new Map<string, number>();
	for (const call of calls) {
		const { town } = Parcel.parse(call).to;
		count.set(town, (count.get(town) ?? 0) + 1);
	}
	return count;
}
