// findRecipe does not say that there may be no such recipe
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
export function findRecipe(title: string): Recipe {
	const found = recipes.find((recipe) => recipe.title === title);
	if (found === undefined) throw new Error(`no recipe for ${title}`);
	return found;
}

/** The same recipe for another number of people. */
export function scale(recipe: Recipe, servings: number): Recipe {
	return { ...recipe, servings };
}
