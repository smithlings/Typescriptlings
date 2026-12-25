// I AM NOT DONE

// A small expense report, in three files. expenses.ts holds the types,
// parse.ts reads the CSV export from the expenses app, and report.ts sums
// it per category. It works on the sample file the team tried, and it was
// written in a hurry by people used to other languages.
//
// Read all three files. Some spots are worth changing and some are fine as
// they are; part of the job is telling which is which.
//
// Done when: `summarize` reports every category's total and the grand total
// for any export the app produces, `parseExpenses` rejects a bad row with an
// Error that names its line, such as `line 3`, and the checks on the source
// pass.
export const CATEGORIES = ["travel", "meals", "office"] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Expense {
	readonly category: Category;
	readonly cents: number;
	readonly note: string;
}
