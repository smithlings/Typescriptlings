// A garden shop sells 1 to 500 plants per order line. The order comes from a
// web form, where every value is text, or from the shop's app, which sends JSON
// with real numbers. The schema for the quantity was copied from a list page,
// where it reads ?page=2 and nobody ever complained.
//
// A wrong page number shows the wrong page. A wrong quantity sends a van.
//
// zod can convert in one step and check the result in the next:
//
//	z.string().transform((s) => s.length).pipe(z.int().max(80)) // "tulip" -> 5
//
// Done when: `readLine` returns an order line, and:
//  - it takes a quantity from 1 to 500, as a whole number or as text that is
//    made of digits only. Zeros in front do no harm: "020" is 20.
//  - it returns undefined for every other quantity, whatever the body holds.
//  - the quantity in the line is always a number.
import { z } from "zod";

const Digits = z.string().regex(/^\d+$/).transform(Number);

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
