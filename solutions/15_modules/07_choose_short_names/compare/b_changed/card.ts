import { shorten } from "./shorten.ts";

/** The title on the card of an article. */
export function cardTitle(name: string): string {
	return shorten(name);
}
