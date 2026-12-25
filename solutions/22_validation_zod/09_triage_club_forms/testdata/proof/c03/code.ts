import { z } from "zod";

const Old = z.object({ name: z.string(), email: z.email() });

function importOld(rows: unknown[]): { members: z.infer<typeof Old>[]; skipped: unknown[] } {
	const members: z.infer<typeof Old>[] = [];
	const skipped: unknown[] = [];
	for (const row of rows) {
		const result = Old.safeParse(row);
		if (result.success) members.push(result.data);
		else skipped.push(row);
	}
	return { members, skipped };
}

export { importOld };
