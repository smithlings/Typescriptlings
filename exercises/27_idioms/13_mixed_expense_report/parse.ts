import { CATEGORIES, type Expense } from "./expenses.ts";

/** Parse the export: a header line, then category,cents,note per line. */
export function parseExpenses(csv: string): Expense[] {
	const lines = csv.split("\n");
	const expenses: Expense[] = [];
	for (let i = 1; i < lines.length; i++) {
		const parts: any = lines[i]?.split(",");
		if (!(CATEGORIES as readonly string[]).includes(parts[0])) {
			throw `line ${i + 1}: unknown category ${JSON.stringify(parts[0])}`;
		}
		expenses.push({ category: parts[0], cents: parts[1], note: parts[2] ?? "" });
	}
	return expenses;
}
