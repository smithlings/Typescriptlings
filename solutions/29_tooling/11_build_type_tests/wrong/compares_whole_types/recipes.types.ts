// Wrong: wants the type to be exactly the same, so a harmless new version is refused
// Caught by: your type tests let a version pass that breaks no app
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

// @ts-expect-error There may be no such recipe.
export const minutes = findRecipe("Bread").minutes;

// @ts-expect-error A number of people is a number.
scale(bread, "8");

// @ts-expect-error This level does not exist.
export const level: Level = "impossible";

// @ts-expect-error The author may have said nothing about it.
export const people: number = larger.servings;

// @ts-expect-error All apps share the same list of tags.
bread.tags.push("quick");

type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
export const same: Same<typeof findRecipe, (title: string) => Recipe | undefined> = true;
