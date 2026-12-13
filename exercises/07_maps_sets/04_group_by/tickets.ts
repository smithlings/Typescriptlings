// I AM NOT DONE

// Map.groupBy and Object.groupBy (ES2024) bucket items by a key you compute,
// in one call:
//
//	const byStatus = Map.groupBy(tickets, (t) => t.status);
//
// Object.groupBy gives a null-prototype object, good when the keys are a
// fixed set of strings. Map.groupBy keeps insertion order and takes any key.
//
// TODO:
//  1. Replace the hand-written loop with Map.groupBy.
export interface Ticket {
	id: number;
	assignee: string | null;
}

export function byAssignee(tickets: readonly Ticket[]): Map<string, Ticket[]> {
	const groups = new Map<string, Ticket[]>();
	for (const t of tickets) {
		const key = t.assignee ?? "unassigned";
		groups.set(key, [t]);
	}
	return groups;
}
