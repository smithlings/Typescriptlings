// Wrong: refuses 100 people, although 100 is allowed
// Caught by: the largest numbers are allowed
// Scales the recipes in ./recipes and says what to buy.
import { join } from "node:path";
import { readBook, readRecipe } from "./book.ts";
import { formatAmount, type Ingredient, type Recipe } from "./recipe.ts";
import { ShoppingList } from "./shopping.ts";

const usage = `usage:
  list
  show NAME PEOPLE
  shop NAME:PEOPLE ...`;

/** Returns what to print. It prints nothing itself, so a mistake at the end leaves stdout empty. */
function answer(args: readonly string[], folder: string): string[] {
	const [command, ...rest] = args;
	const [name, people] = rest;
	if (command === "list" && rest.length === 0) {
		return readBook(folder).map((r) => `${r.name.padEnd(12)} ${r.title}`);
	}
	if (command === "show" && rest.length === 2) {
		const recipe = readRecipe(folder, name!);
		return show(recipe, parsePeople(people!));
	}
	if (command === "shop" && rest.length > 0) {
		const list = new ShoppingList();
		for (const wish of rest) {
			const [name = "", people, ...more] = wish.split(":");
			if (people === undefined || more.length > 0) throw new Error(`"${wish}" is not NAME:PEOPLE, such as pancakes:4`);
			list.add(readRecipe(folder, name), parsePeople(people));
		}
		return list.lines();
	}
	throw new Error(usage);
}

function show(recipe: Recipe, people: number): string[] {
	const line = (i: Ingredient): string =>
		i.hundredths === undefined ? i.what : `${formatAmount((i.hundredths * people) / recipe.serves)} ${i.what}`;
	return [recipe.title, ...recipe.ingredients.map(line), "", ...recipe.steps];
}

function parsePeople(text: string): number {
	const n = Number(text);
	if (!/^[1-9]\d{0,2}$/.test(text) || n >= 100) throw new Error(`"${text}" is not a number of people from 1 to 100`);
	return n;
}

try {
	for (const line of answer(process.argv.slice(2), join(process.cwd(), "recipes"))) console.log(line);
} catch (err) {
	console.error(err instanceof Error ? err.message : err);
	process.exitCode = 1;
}
