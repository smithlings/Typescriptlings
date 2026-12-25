// Wrong: checks the largest amount after turning kilograms into grams
// Caught by: the largest numbers are allowed
// What a recipe is, and how its text is read.

export interface Ingredient {
	/** What to buy, with its unit: "g flour", "eggs", "salt". */
	readonly what: string;
	/** The amount times 100, so that it is a whole number. Nobody measures the salt. */
	readonly hundredths: number | undefined;
}

export interface Recipe {
	readonly name: string;
	readonly title: string;
	readonly serves: number;
	readonly ingredients: readonly Ingredient[];
	readonly steps: readonly string[];
}

/** What one of each unit is in g or ml. */
const units = new Map([
	["g", { small: "g", factor: 1 }],
	["kg", { small: "g", factor: 1000 }],
	["ml", { small: "ml", factor: 1 }],
	["l", { small: "ml", factor: 1000 }],
]);

const HIGHEST = 10_000;

export function parseRecipe(name: string, text: string): Recipe {
	const lines = text.split(/\r?\n/);
	const refuse = (index: number, why: string): never => {
		throw new Error(`${name}.txt, line ${index + 1}: ${why}`);
	};
	const title = lines[0]!;
	if (title.trim() === "") refuse(0, "the title is missing");
	const serves = Number(/^serves ([1-9]\d{0,2})$/.exec(lines[1] ?? "")?.[1] ?? 0);
	if (serves === 0 || serves > 100) refuse(1, 'want "serves" and a number from 1 to 100');
	if (lines[2] !== "") refuse(2, "want an empty line before the ingredients");

	const ingredients: Ingredient[] = [];
	let i = 3;
	for (; i < lines.length && lines[i] !== ""; i++) {
		ingredients.push(
			parseIngredient(lines[i]!) ?? refuse(i, `"${lines[i]}" is not an ingredient such as "0.5 kg flour", "4 eggs" or "salt"`),
		);
	}
	if (ingredients.length === 0) refuse(3, "want at least one ingredient");
	return { name, title, serves, ingredients, steps: lines.slice(i + 1) };
}

export function parseIngredient(line: string): Ingredient | undefined {
	if (/^\p{L}/u.test(line)) return { what: line, hundredths: undefined };
	const [, whole, part = "", rest = ""] = /^(\d{1,5})(?:\.(\d\d?))? (\S.*)$/.exec(line) ?? [];
	if (whole === undefined) return undefined;
	// 12.5 has 50 hundredths after the dot, not 5.
	const hundredths = Number(whole) * 100 + Number(part.padEnd(2, "0"));
	if (hundredths === 0) return undefined;

	const [first = "", ...others] = rest.split(" ");
	const unit = units.get(first);
	if (unit === undefined) return hundredths > HIGHEST * 100 ? undefined : { what: rest, hundredths };
	if (others.length === 0 || others[0] === "") return undefined;
	if (hundredths * unit.factor > HIGHEST * 100) return undefined;
	return { what: [unit.small, ...others].join(" "), hundredths: hundredths * unit.factor };
}

/** Rounds only here, at the very end. The least that anybody can buy is 0.01. */
export function formatAmount(hundredths: number): string {
	return String(Math.max(1, Math.round(hundredths)) / 100);
}
