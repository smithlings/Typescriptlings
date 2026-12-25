import { z } from "zod";

const Hire = z.object({
	day: z.iso.date(),
	extras: z.array(z.string()).default([]),
});

function readHire(body: unknown): z.infer<typeof Hire> {
	const hire = Hire.parse(body);
	if (new Date(hire.day).getUTCDay() === 0) hire.extras.push("cleaning");
	return hire;
}

export { readHire };
