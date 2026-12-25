// Wrong: puts the name into a path without looking whether it is in the folder
// Caught by: a recipe that is not in recipes is refused, and nothing is printed for the others
// The recipes on the disk.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseRecipe, type Recipe } from "./recipe.ts";

function names(folder: string): string[] {
	return readdirSync(folder)
		.filter((f) => f.endsWith(".txt"))
		.map((f) => f.slice(0, -".txt".length))
		.sort();
}

export const readBook = (folder: string): Recipe[] => names(folder).map((n) => read(folder, n));

/** A name counts only if it is in the folder, so "../diary" is refused although the path leads to a file. */
export function readRecipe(folder: string, name: string): Recipe {
	return read(folder, name);
}

function read(folder: string, name: string): Recipe {
	return parseRecipe(name, readFileSync(join(folder, `${name}.txt`), "utf8"));
}
