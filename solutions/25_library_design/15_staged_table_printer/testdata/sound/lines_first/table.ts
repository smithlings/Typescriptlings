// Sound: builds the lines as lists of texts and describes the columns next to them
export interface Column<Row> {
	heading: string;
	value: (row: Row) => unknown;
	right?: boolean;
}
type Field<Row> = Extract<keyof Row, string>;
export interface TableOptions<Row> {
	headings?: Partial<Record<Field<Row>, string>>;
	right?: Field<Row>[];
	columns?: (Field<Row> | Column<Row>)[];
}

export function table<Row extends object>(rows: readonly Row[], options?: TableOptions<Row>): string {
	if (rows.length === 0) return "";
	const names = options?.columns ?? (Object.keys(rows[0] ?? {}) as Field<Row>[]);
	const headings: TableOptions<Row>["headings"] = options?.headings ?? {};
	const columns: Column<Row>[] = [];
	for (const name of names) {
		if (typeof name !== "string") columns.push(name);
		else
			columns.push({
				heading: (headings && Object.hasOwn(headings, name) ? headings[name] : undefined) ?? name,
				value: (row) => row[name],
				right: options?.right?.includes(name) ?? false,
			});
	}
	const lines = [columns.map((c) => c.heading)];
	for (const row of rows) lines.push(columns.map((c) => String(c.value(row) ?? "")));
	for (const [i, { right }] of columns.entries()) {
		const width = lines.reduce((most, line) => Math.max(most, line[i]?.length ?? 0), 0);
		for (const line of lines) line[i] = right ? (line[i] ?? "").padStart(width) : (line[i] ?? "").padEnd(width);
	}
	return lines.map((line) => line.join("  ").replace(/ +$/, "")).join("\n");
}
