// An export can run for minutes. When the user closes the tab, the caller
// aborts the AbortController whose signal it passed in, and the export should
// stop instead of fetching rows nobody will see.
//
//	const controller = new AbortController();
//	const done = exportRows(ids, fetchRow, controller.signal);
//	controller.abort(new Error("user closed the tab"));
//
// Take a signal in anything that can run long (an export, a crawl, a retry
// loop) and pass it on to every call that accepts one, such as fetch.
// `signal.aborted` says whether it has aborted.
//
// Done when: `exportRows` returns every row when nothing aborts, and once the
// signal aborts fetches no further row and rejects with the abort reason. The
// row being fetched can tell from its own signal that it should stop.
export async function exportRows(
	ids: readonly string[],
	fetchRow: (id: string, signal: AbortSignal) => Promise<string>,
	signal: AbortSignal,
): Promise<string[]> {
	const rows: string[] = [];
	for (const id of ids) {
		signal.throwIfAborted();
		rows.push(await fetchRow(id, signal));
	}
	return rows;
}
