// I AM NOT DONE

// A CSV export for any kind of row. columns() is given the fields to export
// and builds one column per field: a header, and a function that formats
// that field of a row as a cell. toCsv() writes the header line, then one
// line per row. The column list is built once and reused for every export.
//
// Something learned in an earlier chapter is wrong in this code, and every
// cell comes out the same.
//
// Done when: `columns` builds one `Column` per field, in order, whose cell
// formats that field of a row, and `toCsv` writes the header line followed by
// one line per row.
export interface Column<T> {
	header: string;
	cell: (row: T) => string;
}

export function columns<T, K extends keyof T & string>(fields: readonly K[]): Column<T>[] {
	const out: Column<T>[] = [];
	for (var i = 0; i < fields.length; i++) {
		out.push({ header: fields[i]!, cell: (row) => String(row[fields[i]!]) });
	}
	return out;
}

export function toCsv<T>(rows: readonly T[], cols: readonly Column<T>[]): string {
	const lines = [cols.map((c) => c.header).join(",")];
	for (const row of rows) lines.push(cols.map((c) => c.cell(row)).join(","));
	return lines.join("\n");
}
