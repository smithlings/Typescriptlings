import { z } from "zod";

const Member = z.object({
	name: z.string(),
	leftOn: z.coerce.date().optional(),
});

function lettersTo(body: unknown): string[] {
	const members = z.array(Member).parse(body);
	return members.filter((member) => member.leftOn !== undefined).map((member) => member.name);
}

export { lettersTo };
