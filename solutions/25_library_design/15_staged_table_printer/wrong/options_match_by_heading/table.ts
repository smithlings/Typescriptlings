// Wrong: looks up `right` by the heading, so a computed column with the name of a field moves too
// Caught by: stage 3: the options of stage 2 still count for fields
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
		const field = Object.keys(first).find((name) => name === heading);
		const cells = [heading, ...rows.map((row) => textOf(value(row)))];
		const width = cells.reduce((most, cell) => Math.max(most, cell.length), 0);
		return cells.map((cell) => (atRight || right.some((name) => name === field) ? cell.padStart(width) : cell.padEnd(width)));
	});
	return ["", ...rows].map((_, line) => printed.map((cells) => cells[line]).join("  ").trimEnd()).join("\n");
}
