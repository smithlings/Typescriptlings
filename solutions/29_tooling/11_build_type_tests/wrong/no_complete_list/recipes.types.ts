// Wrong: nothing in it wants all levels, so a fourth one goes unnoticed
// Caught by: your type tests notice every wrong type
import { findRecipe, type Level, type Recipe, scale } from "./recipes.ts";

// What an app may do.
export const bread: Recipe = { title: "Bread", minutes: 180, level: "hard", tags: [] };
export const larger: Recipe = scale(bread, 8);
export const found: Recipe | undefined = findRecipe("Bread");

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
