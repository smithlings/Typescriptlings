import { Parcel } from "./parcel.ts";

/** What the printer puts on a parcel. */
export function label(call: unknown): string {
	const { to } = Parcel.parse(call);
	return [to.name, [to.line1, to.line2].filter(Boolean).join(", "), to.town].join("\n");
}
