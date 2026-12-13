// I AM NOT DONE

// As with arktype, write the schema once and derive the type from it, so the
// two cannot drift:
//
//	const Tag = z.object({ name: z.string(), color: z.string() });
//	type Tag = z.infer<typeof Tag>;
//
// zod builds schemas from functions: z.string(), z.email(), z.int(), and
// methods that narrow them, such as .min(1) and .optional().
//
// TODO:
//  1. Delete the interface and derive Delivery from the schema with z.infer.
import { z } from "zod";

export const Delivery = z.object({
	id: z.string().min(1),
	url: z.url(),
	attempts: z.int().nonnegative(),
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
