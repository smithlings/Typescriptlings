import { Parcel } from "./parcel.ts";
export function parcelsPerCity(calls: readonly unknown[]): Map<string, number> {
	const count = new Map<string, number>();
	for (const call of calls) {
		const { city } = Parcel.parse(call);
		count.set(city, (count.get(city) ?? 0) + 1);
	}
	return count;
}
