import { z } from "zod";

const text = z.string().trim().min(1);

/** A call of version 1, made into one of version 2. Anything else stays as it is. */
function liftFrom1(call: unknown): unknown {
	// loose() keeps the fields that the schema does not name.
	const old = z.object({ address: z.string() }).loose().safeParse(call);
	if (!old.success) return call;
	const { address } = old.data;
	const comma = address.lastIndexOf(",");
	return { ...old.data, version: 2, address: { street: address.slice(0, Math.max(comma, 0)), city: address.slice(comma + 1) } };
}

/** A call of version 2, made into one of version 3. Anything else stays as it is. */
function liftFrom2(call: unknown): unknown {
	const old = z.object({ id: text, name: text, address: z.object({ street: text, city: text }) }).safeParse(call);
	if (!old.success) return call;
	const { id, name, address } = old.data;
	return { version: 3, id, to: { name, line1: address.street, town: address.city } };
}

const Version3 = z.object({ id: text, to: z.object({ name: text, line1: text, line2: z.string().trim().optional(), town: text }) });

/** A parcel as the partner sends it today. `preprocess` calls the function first and then checks what it returned. */
export const Parcel = z.preprocess((call) => liftFrom2(liftFrom1(call)), Version3);
export type Parcel = z.infer<typeof Parcel>;
