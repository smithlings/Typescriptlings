// I AM NOT DONE

// As with arktype, a hand-written interface next to a schema is a second
// description that drifts from the first, and the compiler checks your code
// against whichever one you happened to annotate. zod derives the type from
// the schema:
//
//	const Tag = z.object({ name: z.string(), color: z.string() });
//	type TagInput = z.input<typeof Tag>; // what the schema accepts
//
// zod builds schemas from functions: z.string(), z.email(), z.int(), and
// methods that narrow them, such as .min(1) and .optional().
//
// Done when: `parseDelivery` returns a valid delivery and undefined for an
// invalid one, and the `Delivery` type has exactly the fields the schema
// checks, lastError included, with the same types. A delivery without
// `attempts` gets 0, so whoever reads it finds a number.
import { z } from "zod";

export const Delivery = z.object({
	id: z.string().min(1),
	url: z.url(),
	attempts: z.int().nonnegative().default(0),
	lastError: z.string().optional(),
});
export interface Delivery {
	id: string;
	url: string;
	attempts: string;
}

export function parseDelivery(data: unknown): Delivery | undefined {
	const result = Delivery.safeParse(data);
	return result.success ? result.data : undefined;
}
