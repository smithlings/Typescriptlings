// Wrong: refuses "020", although it can only mean 20
// Caught by: zeros in front of a quantity do no harm
import { z } from "zod";

const Digits = z.string().regex(/^[1-9]\d*$/).transform(Number);

const Line = z.object({
	sku: z.string().min(1),
	quantity: z.union([z.number(), Digits]).pipe(z.int().min(1).max(500)),
});
export type Line = z.infer<typeof Line>;

/** The order line in a request body that has already been read, from a form or from JSON. */
export function readLine(body: unknown): Line | undefined {
	const result = Line.safeParse(body);
	return result.success ? result.data : undefined;
}
