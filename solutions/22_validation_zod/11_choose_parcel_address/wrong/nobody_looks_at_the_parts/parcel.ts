// Wrong: takes the old address apart and does not check what comes out
// Caught by: a call that has neither form is refused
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
	.object({ id: text, name: text, address: z.object({ street: text, city: text }) })
	.transform(({ id, name, address }): z.input<typeof Checked> => ({ id, name, street: address.street, city: address.city }));

const Checked = z.object({ id: z.string(), name: z.string(), street: z.string(), city: z.string() });
const Call = z.union([Version1, Version2]);

export const readParcel = (call: unknown): Parcel => Call.parse(call);
