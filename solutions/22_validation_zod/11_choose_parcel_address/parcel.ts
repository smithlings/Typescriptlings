// A shop sends its parcels with a delivery partner. The partner calls the shop for each parcel that is
// ready, and the shop prints a label and counts the parcels for each city. Until now a call looked like this:
//
//	{ "id": "D-7", "name": "Ines Moreau", "address": "Rue Haute 12, Brussels" }
//
// The city is what follows the last comma. Since Monday some calls look like this, and nobody can
// say when the last old one will come:
//
//	{ "version": 2, "id": "D-8", "name": "Olu Adeyemi", "address": { "street": "Kade 4", "city": "Ghent" } }
//
// This is a judging exercise. You decide in which form the program works with a parcel. Once the
// tests pass, the runner shows you two designs and asks which you would rather keep.
//
// Done when: `label` and `parcelsPerCity` take calls of both forms, also mixed in one list, and:
//  - a label has three lines: the name, the street and the city. Spaces around them do not count,
//    also when the parcels of a city are counted.
//  - a call that has neither form throws an Error, and so does one whose name, street or
//    city is empty. An old address without a comma has no city.
//  - fields that are not shown here do not matter.
import { z } from "zod";

/** A parcel as the shop thinks of it. Who sent it, and in which form, does not matter here. */
export interface Parcel {
	id: string;
	name: string;
	street: string;
	city: string;
}

const text = z.string().trim().min(1);

const Version1 = z.object({ id: text, name: text, address: z.string() }).transform(({ id, name, address }): z.input<typeof Checked> => {
	const comma = address.lastIndexOf(",");
	return { id, name, street: address.slice(0, Math.max(comma, 0)), city: address.slice(comma + 1) };
});

const Version2 = z
	.object({ id: text, name: text, address: z.object({ street: text, city: text }) })
	.transform(({ id, name, address }): z.input<typeof Checked> => ({ id, name, street: address.street, city: address.city }));

const Checked = z.object({ id: text, name: text, street: text, city: text });
/** `union` takes the first schema that fits, and `pipe` gives its result to the next one. */
const Call = z.union([Version1, Version2]).pipe(Checked);

export const readParcel = (call: unknown): Parcel => Call.parse(call);
