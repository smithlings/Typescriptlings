// Wrong: gives fetchRow a signal that never aborts, so the row in flight runs on
// Caught by: an abort stops the export before the next row
export async function exportRows(
	ids: readonly string[],
	fetchRow: (id: string, signal: AbortSignal) => Promise<string>,
	signal: AbortSignal,
): Promise<string[]> {
	const rows: string[] = [];
	for (const id of ids) {
		signal.throwIfAborted();
		rows.push(await fetchRow(id, new AbortController().signal));
	}
	return rows;
}
