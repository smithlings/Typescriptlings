// Wrong: digits with a space or a line end behind them are accepted
// Caught by: text that is not made of digits only is refused
import { z } from "zod";

const Digits = z.string().regex(/^\d+\s*$/).transform(Number);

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
