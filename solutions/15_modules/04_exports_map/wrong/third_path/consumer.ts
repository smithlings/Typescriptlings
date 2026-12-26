// Wrong: gives an internal file a public path of its own
// Caught by: no other file of the package can be imported
import { normalize } from "@acme/slugs";
import { examples } from "@acme/slugs/testing";

export function tagFor(label: string): string {
	return `#${normalize(label)}`;
}

export const exampleTags = examples.map(tagFor);
