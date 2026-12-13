// I AM NOT DONE

// break leaves the innermost loop only. To stop an outer loop from inside an
// inner one, label the outer loop and break to the label:
//
//	search: for (const row of rows) {
//		for (const cell of row) {
//			if (cell === target) break search;
//		}
//	}
//
// Often the clearer fix is a function that returns, but a label is right when
// the loop is short and the function would only exist to return early.
//
// TODO:
//  1. Stop scanning the whole grid at the first seat that is free.
/** Returns "row-seat" of the first free seat, scanning row by row. */
export function firstFreeSeat(rows: readonly (readonly boolean[])[]): string | undefined {
	let found: string | undefined;
	for (const [r, seats] of rows.entries()) {
		for (const [s, taken] of seats.entries()) {
			if (!taken) {
				found = `${r + 1}-${s + 1}`;
				break;
			}
		}
	}
	return found;
}
