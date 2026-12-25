import { CATEGORIES, type Category, type Expense } from "./expenses.ts";

function isCategory(text: string): text is Category {
	return (CATEGORIES as readonly string[]).includes(text);
}

/** Parse the export: a header line, then category,cents,note per line. */
export function parseExpenses(csv: string): Expense[] {
	const expenses: Expense[] = [];
	for (const [i, line] of csv.split("\n").entries()) {
		if (i === 0 || line.trim() === "") continue;
		const [category = "", cents = "", note = ""] = line.split(",");
		if (!isCategory(category)) throw new Error(`line ${i + 1}: unknown category ${JSON.stringify(category)}`);
		const amount = Number(cents);
		if (cents === "" || !Number.isInteger(amount) || amount < 0) {
			throw new Error(`line ${i + 1}: ${JSON.stringify(cents)} is not a whole number of cents`);
		}
		expenses.push({ category, cents: amount, note });
	}
	return expenses;
}
