// Wrong: asks for `version` and takes everything without one for an old call that is fine
// Caught by: a call that has neither form is refused
import { z } from "zod";

const text = z.string().trim().min(1);
const Version2 = z.object({ id: text, name: text, address: z.object({ street: text, city: text }) });
const Version1 = z.object({ id: text, name: text, address: z.string() });

export function readParcel(call: unknown) {
	if (z.object({ version: z.literal(2) }).safeParse(call).success) {
		const { id, name, address } = Version2.parse(call);
		return { id, name, ...address };
	}
	const { id, name, address } = Version1.parse(call);
	const parts = address.split(",").map((part) => part.trim());
	return { id, name, street: parts.slice(0, -1).join(", "), city: parts.at(-1) ?? "" };
}
