// I AM NOT DONE

// Import contacts from CSV lines. Two kinds of failure, two treatments:
//
//	a bad row          expected; skip it and report it by line number
//	an unreadable file not ours to fix; let it go up with context
//
// TODO:
//  1. Collect bad rows as values, keep importing (05).
//  2. Wrap a read failure with the path and its cause (02), so the caller
//     sees which file broke.
export interface Contact {
	name: string;
	email: string;
}

export interface ImportReport {
	imported: Contact[];
	rejected: { line: number; reason: string }[];
}

function parseRow(row: string): { ok: true; value: Contact } | { ok: false; error: string } {
	const [name, email, ...rest] = row.split(",").map((s) => s.trim());
	if (rest.length > 0) return { ok: false, error: "too many columns" };
	if (!name) return { ok: false, error: "missing name" };
	if (!email?.includes("@")) return { ok: false, error: "invalid email" };
	return { ok: true, value: { name, email } };
}

export function importContacts(path: string, read: (path: string) => string): ImportReport {
	let text = "";
	try {
		text = read(path);
	} catch (err) {
		console.error(err);
	}
	const report: ImportReport = { imported: [], rejected: [] };
	for (const [i, row] of text.split("\n").entries()) {
		if (row.trim() === "") continue;
		const parsed = parseRow(row);
		if (!parsed.ok) throw new Error(`line ${i + 1}: ${parsed.error}`);
		report.imported.push(parsed.value);
	}
	return report;
}
