// I AM NOT DONE

// A query string is all strings: ?page=2&archived=false. z.coerce converts
// before checking, so z.coerce.number() turns "2" into 2.
//
// Coercion runs JavaScript's own conversion, with its surprises:
//
//	z.coerce.number()   ""      -> 0      (Number(""))
//	z.coerce.boolean()  "false" -> true   (Boolean("false"): any non-empty string)
//
// For flags, use z.stringbool(), which accepts "true"/"false", "1"/"0",
// "yes"/"no", "on"/"off" and a few more, and rejects anything else.
//
// TODO:
//  1. Make ?archived=false mean false.
import { z } from "zod";

const ListQuery = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(20),
	archived: z.coerce.boolean().default(false),
});
export type ListQuery = z.infer<typeof ListQuery>;

export function parseQuery(search: string): ListQuery | undefined {
	const result = ListQuery.safeParse(Object.fromEntries(new URLSearchParams(search)));
	return result.success ? result.data : undefined;
}
