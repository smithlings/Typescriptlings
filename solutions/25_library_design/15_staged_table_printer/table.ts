// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// A small library prints lists as tables of text, for logs and terminals. Many programs use it,
// so a call that works today has to give the same text after every stage.
//
//	table([{ item: "Oak table", cents: 45000 }, { item: "Lamp", cents: 4900 }])
//
//	item       cents
//	Oak table  45000
//	Lamp       4900
//
// Done when: `table` passes the tests of every stage, and:
//  - the first line has the names of the fields of the first row, and each row has one line.
//  - a column is as wide as its longest text, the heading included, and there are two spaces
//    between two columns. No line ends with a space, so a row without any text is an empty line.
//    There is a line break between two lines, and none after the last one.
//  - null and undefined are an empty text. Any other value is shown as `String` shows it. No
//    value here has a line break in it.
//  - a list without rows gives "".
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
		const width = cells.reduce((most, cell) => Math.max(most, cell.length), 0);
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
