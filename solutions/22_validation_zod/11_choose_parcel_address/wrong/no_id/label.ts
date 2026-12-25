import { Parcel } from "./parcel.ts";
export function label(call: unknown): string {
	const { name, street, city } = Parcel.parse(call);
	return [name, street, city].join("\n");
}
