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
	const all = names(folder);
	if (!all.includes(name)) throw new Error(`there is no recipe "${name}". There are: ${all.join(", ")}`);
	return read(folder, name);
}

function read(folder: string, name: string): Recipe {
	return parseRecipe(name, readFileSync(join(folder, `${name}.txt`), "utf8"));
}
