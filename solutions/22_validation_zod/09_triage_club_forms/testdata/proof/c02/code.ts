import { z } from "zod";

const Address = z.object({
	street: z.string().min(1).max(100),
	city: z.string().min(1).max(60),
});

function changeAddress(body: unknown, save: (fields: object) => void): boolean {
	const result = Address.safeParse(body);
	if (result.success) save(result.data);
	return result.success;
}

export { changeAddress };
