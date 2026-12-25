// Wrong: a text that begins with spaces loses them
// Caught by: a value is shown as String shows it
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

const textOf = (value: unknown): string => String(value ?? "").trim();

/** Asks for the caller's own fields only. A column can be called `constructor`, and every object inherits one. */
const headingOf = <Field extends string>(headings: { [Name in Field]?: string } | undefined, field: Field): string =>
	(headings && Object.hasOwn(headings, field) ? headings[field] : undefined) ?? field;

export function table<Row extends object>(rows: readonly Row[], options: TableOptions<NoInfer<Row>> = {}): string {
	const [first] = rows;
	if (first === undefined) return "";
	const { headings, right = [], columns = Object.keys(first) as (keyof Row & string)[] } = options;
	const printed = columns.map((column) => {
		const {
			heading,
			value,
			right: atRight,
		}: Column<Row> = typeof column === "object"
			? column
			: { heading: headingOf(headings, column), value: (row) => row[column], right: right.includes(column) };
		const cells = [heading, ...rows.map((row) => textOf(value(row)))];
		const width = Math.max(...cells.map((cell) => cell.length));
		return cells.map((cell) => (atRight ? cell.padStart(width) : cell.padEnd(width)));
	});
	return ["", ...rows]
		.map((_, line) =>
			printed
				.map((cells) => cells[line])
				.join("  ")
				.trimEnd(),
		)
		.join("\n");
}
