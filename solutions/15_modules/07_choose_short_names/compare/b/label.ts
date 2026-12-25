import { shorten } from "./shorten.ts";

/** The first line on the label of a parcel. */
export function labelText(name: string): string {
	return shorten(name);
}
