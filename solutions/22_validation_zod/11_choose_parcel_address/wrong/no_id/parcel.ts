// Wrong: the id is not needed for a label, so nobody notices a call without one
// Caught by: a call that has neither form is refused
import { z } from "zod";
const text = z.string().trim().min(1);
const Old = z.object({  name: text, address: z.string().includes(",") }).transform(({ name, address }) => {
	const comma = address.lastIndexOf(",");
	return { name, street: address.slice(0, comma).trim(), city: address.slice(comma + 1).trim() };
}).pipe(z.object({ name: text, street: text, city: text }));
const Next = z.object({  name: text, address: z.object({ street: text, city: text }) }).transform(({ name, address }) => ({ name, ...address }));
export const Parcel = z.union([Old, Next]);
export type Parcel = z.infer<typeof Parcel>;
