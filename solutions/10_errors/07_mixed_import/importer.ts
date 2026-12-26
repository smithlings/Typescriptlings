// Import contacts from CSV text. Two kinds of failure come up, and they
// deserve different treatment:
//
//	a bad row          expected; whoever imports must see which line
//	an unreadable file not ours to fix; the caller must see which file
//
// Today one bad row throws the whole import away, and an unreadable file is
// logged and then reported as an empty, successful import.
//
// Done when: `importContacts` imports the good rows, reports each bad one by
// line number and reason, and fails on an unreadable file with an Error whose
// message is "import contacts from <path>" and whose cause is the read error.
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
	let text: string;
	try {
		text = read(path);
	} catch (err) {
		throw new Error(`import contacts from ${path}`, { cause: err });
	}
	const report: ImportReport = { imported: [], rejected: [] };
	for (const [i, row] of text.split("\n").entries()) {
		if (row.trim() === "") continue;
		const parsed = parseRow(row);
		if (parsed.ok) report.imported.push(parsed.value);
		else report.rejected.push({ line: i + 1, reason: parsed.error });
	}
	return report;
}
