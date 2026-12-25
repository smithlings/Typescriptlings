interface CsvOptions {
	/** Stands between two fields. Default: ";" */
	separator?: string;
}

function toCsv(rows: readonly (readonly string[])[], options: CsvOptions = {}): string {
	const { separator = ";" } = options;
	const quote = (field: string): string =>
		/["\r\n]/.test(field) || field.includes(separator) ? `"${field.replaceAll('"', '""')}"` : field;
	return rows.map((row) => row.map(quote).join(separator)).join("\n");
}

export { toCsv };
