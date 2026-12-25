// Wrong: lets " 7 " and "0x10" through, because it checks that the value is text but not what the text says
// Caught by: text that is not made of digits only is refused
import { z } from "zod";

const Line = z.object({
	sku: z.string().min(1),
	quantity: z.union([z.number(), z.string()]).transform(Number).pipe(z.int().min(1).max(500)),
});
export type Line = z.infer<typeof Line>;

/** The order line in a request body that has already been read, from a form or from JSON. */
export function readLine(body: unknown): Line | undefined {
	const result = Line.safeParse(body);
	return result.success ? result.data : undefined;
}
