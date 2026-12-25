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

const Version3 = z
	.object({ version: z.literal(3), id: text, to: z.object({ name: text, line1: text, line2: z.string().trim().optional(), town: text }) })
	.transform(
		({ id, to }): z.input<typeof Checked> => ({
			id,
			name: to.name,
			street: [to.line1, to.line2].filter(Boolean).join(", "),
			city: to.town,
		}),
	);

const Checked = z.object({ id: text, name: text, street: text, city: text });
/** `union` takes the first schema that fits, and `pipe` gives its result to the next one. */
const Call = z.union([Version1, Version2, Version3]).pipe(Checked);

export const readParcel = (call: unknown): Parcel => Call.parse(call);
