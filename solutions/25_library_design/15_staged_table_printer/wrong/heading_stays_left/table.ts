// Wrong: puts the numbers at the right edge and leaves the heading at the left
// Caught by: stage 2: the heading goes to the right edge too
/** One column: what stands above it, and what a row shows in it. */
export interface Column<Row> {
	heading: string;
	value: (row: Row) => unknown;
	/** Put the texts at the right edge, as for numbers. */
	right?: boolean;
}

export interface TableOptions<Row> {
	headings?: { [Field in keyof Row]?: string };
	right?: readonly (keyof Row)[];
	columns?: readonly ((keyof Row & string) | Column<Row>)[];
}

const textOf = (value: unknown): string => String(value ?? "");

export function table<Row extends object>(rows: readonly Row[], options: TableOptions<NoInfer<Row>> = {}): string {
	const [first] = rows;
	if (first === undefined) return "";
	const { headings, right = [], columns = Object.keys(first) as (keyof Row & string)[] } = options;
	const printed = columns.map((column) => {
		const { heading, value, right: atRight }: Column<Row> =
			typeof column === "object"
				? column
				: { heading: headings?.[column] ?? column, value: (row) => row[column], right: right.includes(column) };
		const cells = [heading, ...rows.map((row) => textOf(value(row)))];
		const width = cells.reduce((most, cell) => Math.max(most, cell.length), 0);
		return cells.map((cell, line) => (atRight && line > 0 ? cell.padStart(width) : cell.padEnd(width)));
	});
	return ["", ...rows].map((_, line) => printed.map((cells) => cells[line]).join("  ").trimEnd()).join("\n");
}
