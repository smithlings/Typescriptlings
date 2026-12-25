import { z } from "zod";

const Fees = z.object({
	adult: z.int().positive(),
	child: z.int().positive(),
});

function start(file: string): string {
	const fees = Fees.parse(JSON.parse(file));
	return `ready, ${fees.adult} cents for adults and ${fees.child} for children`;
}

export { start };
