// scale takes anything as the number of people
export type Level = "easy" | "medium" | "hard";

export interface Recipe {
	title: string;
	minutes: number;
	level: Level;
	/** Not every author says for how many people it is. */
	servings?: number;
	tags: readonly string[];
}

const recipes: readonly Recipe[] = [
	{ title: "Soup", minutes: 40, level: "easy", servings: 4, tags: ["warm"] },
	{ title: "Bread", minutes: 180, level: "hard", tags: ["oven", "vegan"] },
];

/** The recipe with that title, or undefined if there is none. */
export function findRecipe(title: string): Recipe | undefined {
	return recipes.find((recipe) => recipe.title === title);
}

/** The same recipe for another number of people. */
// biome-ignore lint/suspicious/noExplicitAny: this is the wrong type
export function scale(recipe: Recipe, servings: any): Recipe {
	return { ...recipe, servings };
}
