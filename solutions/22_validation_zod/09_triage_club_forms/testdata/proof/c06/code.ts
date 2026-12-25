import { z } from "zod";

const NewMember = z.object({
	name: z.string().min(1),
	phone: z.string().min(5).optional(),
});

function join(body: string, add: (member: z.infer<typeof NewMember>) => void): boolean {
	const result = NewMember.safeParse(JSON.parse(body));
	if (result.success) add(result.data);
	return result.success;
}

export { join };
