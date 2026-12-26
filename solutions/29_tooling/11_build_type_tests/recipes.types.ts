// Other people build their apps on this recipe library. It has tests for what it does, and
// none for its types. In version 1.4 `findRecipe` began to return `any`. All tests
// were green, and for a month every typing error in every app compiled.
//
// The tests for that are not run. The compiler reads this file, and a line that should not
// compile gets a comment. If the line does compile one day, the comment is the error:
//
//	// @ts-expect-error A title is a text.
//	findRecipe(7);
//
// The types in recipes.ts are right. In `mutants/` are versions of it with one wrong type
// each. The test puts them in its place, one by one, and says which one you missed.
//
// Done when:
//  - this file compiles with recipes.ts, and with no version in `mutants/`.
//  - it also compiles with `next/recipes.ts`. That version only takes more and gives one
//    more field, and no app breaks from that.
//  - there is no `any`, no `as` and no `!` in it. Export what you declare, or the
//    compiler complains that nobody uses it.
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
