// A promise cannot be cancelled from outside. Cancellation is cooperative:
// the caller makes an AbortController and passes its signal down, and the
// long-running code checks it between steps:
//
//	for (const page of pages) {
//		signal.throwIfAborted(); // throws signal.reason if aborted
//		await render(page);
//	}
//
// Take a signal in anything that can run long (an export, a crawl, a retry
// loop) and pass it on to every call that accepts one, such as fetch. A user
// who closes the tab should stop the work, not just stop watching it.
//
// TODO:
//  1. Check the signal before each row, so an aborted export stops.
export async function exportRows(
	ids: readonly string[],
	fetchRow: (id: string) => Promise<string>,
	signal: AbortSignal,
): Promise<string[]> {
	const rows: string[] = [];
	for (const id of ids) {
		signal.throwIfAborted();
		rows.push(await fetchRow(id));
	}
	return rows;
}
