// Wrong: only the label takes the spaces away, so " Ghent" is a city of its own
// Caught by: a van takes the parcels of a city, whatever form their calls had
import { z } from "zod";
const text = z.string().regex(/\S/);
const Old = z.object({ id: text, name: text, address: z.string().includes(",") }).transform(({ name, address }) => {
	const comma = address.lastIndexOf(",");
	return { name, street: address.slice(0, comma).trim(), city: address.slice(comma + 1).trim() };
}).pipe(z.object({ name: text, street: text, city: text }));
const Next = z.object({ id: text, name: text, address: z.object({ street: text, city: text }) }).transform(({ name, address }) => ({ name, ...address }));
export const Parcel = z.union([Old, Next]);
export type Parcel = z.infer<typeof Parcel>;
