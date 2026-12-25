// Sound: compares each type exactly and shows no use. Seven lines cover the library, and a reader has to trust `Same`
import type { findRecipe, Level, Recipe, scale } from "./recipes.ts";

type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
export const found: Same<ReturnType<typeof findRecipe>, Recipe | undefined> = true;
export const scaled: Same<ReturnType<typeof scale>, Recipe> = true;
export const people: Same<Parameters<typeof scale>[1], number> = true;
export const level: Same<Level, "easy" | "medium" | "hard"> = true;
export const field: Same<Recipe["level"], Level> = true;
export const servings: Same<Pick<Recipe, "servings">, { servings?: number }> = true;
export const tags: Same<Recipe["tags"], readonly string[]> = true;
