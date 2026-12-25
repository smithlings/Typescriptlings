import { CATEGORIES, type Category, type Expense } from "./expenses.ts";
import { parseExpenses } from "./parse.ts";

const euros = (cents: number): string => (cents / 100).toFixed(2);

export function totals(expenses: readonly Expense[]): Map<Category, number> {
	const sums = new Map<Category, number>();
	for (const expense of expenses) {
		sums.set(expense.category, (sums.get(expense.category) ?? 0) + expense.cents);
	}
	return sums;
}

/** One line per category that has expenses, in a fixed order, then the total. */
export function summarize(csv: string): string {
	const sums = totals(parseExpenses(csv));
	const lines: string[] = [];
	let grand = 0;
	for (const category of CATEGORIES) {
		const sum = sums.get(category);
		if (sum === undefined) continue;
		lines.push(`${category}: ${euros(sum)}`);
		grand += sum;
	}
	lines.push(`total: ${euros(grand)}`);
	return lines.join("\n");
}
