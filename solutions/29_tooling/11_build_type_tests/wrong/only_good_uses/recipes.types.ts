// Wrong: only lines that compile, and any passes them all
// Caught by: your type tests notice every wrong type
import { findRecipe, type Level, type Recipe, scale } from "./recipes.ts";

// What an app may do.
export const bread: Recipe = { title: "Bread", minutes: 180, level: "hard", tags: [] };
export const larger: Recipe = scale(bread, 8);
export const found: Recipe | undefined = findRecipe("Bread");
export const stars: Record<Level, number> = { easy: 1, medium: 2, hard: 3 };
export const starsOf = (recipe: Recipe): number => {
	switch (recipe.level) {
		case "easy":
			return 1;
		case "medium":
			return 2;
		case "hard":
			return 3;
	}
};
