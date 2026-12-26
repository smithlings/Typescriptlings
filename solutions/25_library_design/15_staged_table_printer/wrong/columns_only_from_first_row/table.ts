// Wrong: a chosen column is dropped if the first row has no such field
// Caught by: stage 3: a chosen field is a column, also if the first row does not have it
export type Column<Row> = (keyof Row & string) | { heading: string; value: (row: Row) => unknown; right?: boolean };
export interface Options<Row> {
	right?: readonly (keyof Row & string)[];
	headings?: { [Field in keyof Row & string]?: string };
	columns?: readonly Column<Row>[];
}
const show = (value: unknown): string => (value === null || value === undefined ? "" : String(value));

export function table<Row extends object>(rows: readonly Row[], options: Options<Row> = {}): string {
	const [first] = rows;
	if (first === undefined) return "";
	const names = Object.keys(first) as (keyof Row & string)[];
	const columns = (options.columns ?? names).filter((c) => typeof c !== "string" || names.includes(c)).map((c) => {
		if (typeof c !== "string") return { right: false, ...c };
		return { heading: options.headings?.[c] ?? c, value: (row: Row): unknown => row[c], right: options.right?.includes(c) ?? false };
	});
	const texts = [columns.map((c) => c.heading), ...rows.map((row) => columns.map((c) => show(c.value(row))))];
	const widths = columns.map((_, i) => Math.max(...texts.map((line) => line[i]?.length ?? 0)));
	return texts
		.map((line) => line.map((t, i) => (columns[i]?.right ? t.padStart(widths[i] ?? 0) : t.padEnd(widths[i] ?? 0))).join("  ").trimEnd())
		.join("\n");
}
