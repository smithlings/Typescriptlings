// I AM NOT DONE

// break leaves the innermost loop only. In nested loops, a break in the inner
// one lets the outer one carry on, which is easy to miss when a later pass
// overwrites the result. A label names a loop, so break or continue can say
// which one it means:
//
//	rows: for (const row of grid) {
//		for (const cell of row) if (cell === "") continue rows;
//	}
//
// Often the clearer fix is a function that returns early; a label is right
// when the loop is short.
//
// TODO:
//  1. Find which loop the break leaves.
//  2. Stop the whole scan at the first free seat.
//
// Done when: `firstFreeSeat` returns "row-seat" of the earliest free seat, or
// undefined when every seat is taken.
/** Returns "row-seat" of the first free seat, scanning row by row. In each row, `true` is a taken seat. */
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
