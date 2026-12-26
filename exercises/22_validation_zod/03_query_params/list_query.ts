// I AM NOT DONE

// A query string is all strings: ?page=2&archived=false. Before checking,
// z.coerce runs JavaScript's own conversion on the input (Number(),
// String(), Boolean(), and so on), so z.coerce.number() turns "2" into 2:
//
//	z.coerce.number().int().min(1)  // "2" -> 2, "two" -> refused
//	z.coerce.string()               // 42 -> "42"
//
// Defaults fill in params the URL leaves out, so the handler always gets a
// full, typed query. If a default is a list, zod makes a copy of it for each parse,
// so that nobody can change it for the next one.
//
// Done when: `parseQuery` gives page 1, limit 20 and archived false when the
// params are missing, converts given values ("true" and "false" for
// archived), and returns undefined for out-of-range or junk values.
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
