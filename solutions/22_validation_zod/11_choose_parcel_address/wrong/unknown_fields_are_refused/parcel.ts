// Wrong: refuses a call because of a field that the shop does not use
// Caught by: a field that nobody knows does not stop a parcel
import { z } from "zod";

/** A parcel as the shop thinks of it. Who sent it, and in which form, does not matter here. */
export interface Parcel {
	id: string;
	name: string;
	street: string;
	city: string;
}

const text = z.string().trim().min(1);

const Version1 = z.object({ id: text, name: text, address: z.string() }).transform(({ id, name, address }): z.input<typeof Checked> => {
	const comma = address.lastIndexOf(",");
	return { id, name, street: address.slice(0, Math.max(comma, 0)), city: address.slice(comma + 1) };
});

const Version2 = z
	.strictObject({ version: z.literal(2), id: text, name: text, address: z.strictObject({ street: text, city: text }) })
	.transform(({ id, name, address }): z.input<typeof Checked> => ({ id, name, street: address.street, city: address.city }));

const Checked = z.object({ id: text, name: text, street: text, city: text });
const Call = z.union([Version1, Version2]).pipe(Checked);

export const readParcel = (call: unknown): Parcel => Call.parse(call);
