import { shorten } from "./shorten.ts";

const ROOM = 18;

/** The first line on the label of a parcel. */
export function labelText(name: string): string {
	if (name.length <= ROOM) return name;
	const comma = name.lastIndexOf(",");
	if (comma === -1) return shorten(name, ROOM, ".");
	const colour = name.slice(comma);
	return shorten(name.slice(0, comma), ROOM - colour.length, ".") + colour;
}
