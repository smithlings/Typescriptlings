// Sound: the uses that must fail stand inside one function, as in a real app, and one line compares the levels with a list
import { findRecipe, type Level, type Recipe, scale } from "./recipes.ts";

export const levels: [Level] extends ["easy" | "medium" | "hard"] ? true : false = true;
export const mine = { title: "Tea", minutes: 3, level: "easy", tags: [] } satisfies Recipe;
export const words: string[] = [scale(mine, 2).title];

export function show(title: string): string {
	const recipe = findRecipe(title);
	// @ts-expect-error It can be undefined.
	recipe.title;
	// @ts-expect-error A text is no number.
	scale(mine, title);
	if (recipe === undefined) return "";
	// @ts-expect-error The tags belong to the library.
	recipe.tags.pop();
	return recipe.title;
}
