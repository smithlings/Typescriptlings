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

/** A parcel as the partner sends it today. `preprocess` calls the function first and then checks what it returned. */
export const Parcel = z.preprocess(liftFrom1, z.object({ id: text, name: text, address: z.object({ street: text, city: text }) }));
export type Parcel = z.infer<typeof Parcel>;
