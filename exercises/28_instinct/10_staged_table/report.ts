// I AM NOT DONE

// This exercise grows in stages, like a feature after it ships. Stage 1
// is below; the runner shows the next stage's tests once this one passes,
// and after each stage it prints how many lines and files you changed,
// next to the reference. A design that makes the next change cheap is
// usually the better one, even when both pass today.
//
// renderTable prints rows for a terminal: each column as wide as its widest
// cell, cells padded on the right and separated by two spaces, a line of
// dashes under the headers, and no spaces at the end of a line:
//
//	name   city
//	-----  ------
//	Ada    London
//
// Done when: `renderTable` passes the tests of every stage.
export function renderTable(headers: string[], rows: string[][]): string {
	throw new Error(`renderTable is not written yet (${headers.length} columns, ${rows.length} rows)`);
}
