// Wrong: reaches around the exports map with a relative path
// Caught by: consumer.ts also works in another package that installs @acme/slugs
import { normalize } from "./internal/normalize.ts";
import { examples } from "@acme/slugs/testing";

export function tagFor(label: string): string {
	return `#${normalize(label)}`;
}

export const exampleTags = examples.map(tagFor);
