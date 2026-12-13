// Summarise an access log per path, for a reader in a given locale:
//
//	GET /api/orders 200 12
//	GET /api/orders 503 340
//
// becomes "/api/orders: 2 requests, 50% errors". Lines that do not parse are
// skipped. An error is any status of 500 or more.
//
// TODO:
//  1. Group the entries by path with Map.groupBy (07_maps_sets/04).
//  2. Format the error rate with Intl.NumberFormat's percent style (05), so
//     German readers get "33,3 %".
export interface Entry {
	path: string;
	status: number;
}

export function parseLine(line: string): Entry | undefined {
	const [method, path, status, ms, ...rest] = line.trim().split(/\s+/);
	if (method === undefined || path === undefined || ms === undefined || rest.length > 0) return undefined;
	const code = Number(status);
	return Number.isInteger(code) && code >= 100 && code <= 599 ? { path, status: code } : undefined;
}

export function report(lines: readonly string[], locale: string): string[] {
	const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
	const entries = lines.map(parseLine).filter((e) => e !== undefined);
	const byPath = Map.groupBy(entries, (e) => e.path);
	return [...byPath].map(([path, hits]) => {
		const errors = hits.filter((h) => h.status >= 500).length;
		return `${path}: ${hits.length} requests, ${percent.format(errors / hits.length)} errors`;
	});
}
