// Wrong: z.input is what goes into the schema, and there attempts may be missing
// Caught by: delivery.test.ts TS18048
import { z } from "zod";

export const Delivery = z.object({
	id: z.string().min(1),
	url: z.url(),
	attempts: z.int().nonnegative().default(0),
	lastError: z.string().optional(),
});
export type Delivery = z.input<typeof Delivery>;

export function parseDelivery(data: unknown): Delivery | undefined {
	const result = Delivery.safeParse(data);
	return result.success ? result.data : undefined;
}
