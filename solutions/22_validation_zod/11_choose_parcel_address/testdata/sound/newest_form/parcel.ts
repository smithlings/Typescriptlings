// Sound: older calls are lifted to the newest form of the partner, and the program uses that form
import { z } from "zod";

const text = z.string().trim().min(1);

/** A call of version 1, made into one of version 2. Anything else stays as it is. */
function lift(call: unknown): unknown {
	const old = z.object({ address: z.string() }).loose().safeParse(call);
	if (!old.success) return call;
	const { address } = old.data;
	const comma = address.lastIndexOf(",");
	return { ...old.data, version: 2, address: { street: address.slice(0, Math.max(comma, 0)), city: address.slice(comma + 1) } };
}

/** A parcel as the partner sends it today. */
export const Parcel = z.preprocess(lift, z.object({ id: text, name: text, address: z.object({ street: text, city: text }) }));
export type Parcel = z.infer<typeof Parcel>;
