export type Level = "easy" | "medium" | "hard";

export interface Recipe {
	title: string;
	minutes: number;
	level: Level;
	/** Not every author says for how many people it is. */
	servings?: number;
	tags: readonly string[];
	/** The book or the page it comes from. */
	source?: string;
}

const recipes: readonly Recipe[] = [
	{ title: "Soup", minutes: 40, level: "easy", servings: 4, tags: ["warm"] },
	{ title: "Bread", minutes: 180, level: "hard", tags: ["oven", "vegan"] },
];

/** The recipe with that title, or undefined if there is none. */
export function findRecipe(title: string | RegExp): Recipe | undefined {
	return recipes.find((recipe) => (typeof title === "string" ? recipe.title === title : title.test(recipe.title)));
}

/** The same recipe for another number of people. */
export function scale(recipe: Recipe, servings: number): Recipe {
	return { ...recipe, servings };
}
