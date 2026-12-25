import { z } from "zod";

const Member = z.object({
	name: z.string(),
	status: z.enum(["active", "paused"]).catch("active"),
});

function whoPays(records: unknown[]): string[] {
	const members = z.array(Member).parse(records);
	return members.filter((member) => member.status === "active").map((member) => member.name);
}

export { whoPays };
