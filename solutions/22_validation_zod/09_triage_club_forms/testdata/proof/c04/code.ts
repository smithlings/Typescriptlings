import { z } from "zod";

const Won = z.int().min(0).max(20);

function answer(body: unknown): string {
	const won = Won.safeParse(body).data;
	if (!won) return "Please enter a number from 0 to 20";
	return `Saved: ${won} games won`;
}

export { answer };
