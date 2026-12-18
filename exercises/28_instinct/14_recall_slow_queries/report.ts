// I AM NOT DONE

// The on-call report for the database: it takes the slow query log and
// lists the worst queries by a column the engineer picks, so the hunt
// starts at the right place. Last week someone asked for the worst by
// "durationMS" and got the log in arrival order, with no error, and
// chased the wrong query for an hour. An idea from an earlier chapter is
// wrong in this code.
//
// Done when: `worstBy` returns the top rows of a `SlowQuery` list by the
// chosen column, largest first, and a column that does not exist is
// rejected before the code runs.
export interface SlowQuery {
	sql: string;
	durationMs: number;
	rowsScanned: number;
	calls: number;
}

export function worstBy(rows: readonly SlowQuery[], column: string, limit: number): SlowQuery[] {
	const value = (row: SlowQuery) => Number((row as unknown as Record<string, unknown>)[column]) || 0;
	return rows.toSorted((a, b) => value(b) - value(a)).slice(0, limit);
}
