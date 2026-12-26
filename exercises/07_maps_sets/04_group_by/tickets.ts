// I AM NOT DONE

// Map.groupBy and Object.groupBy (ES2024) bucket items by a key you compute,
// in one call, so there is no hand-written "get the bucket or make one" loop
// to get wrong:
//
//	const byStatus = Object.groupBy(orders, (o) => o.status);
//
// Object.groupBy gives a null-prototype object, good when the keys are a
// fixed set of strings. Map.groupBy keeps insertion order and takes any key.
//
// Done when: `byAssignee` puts every `Ticket` in its assignee's group, with
// unassigned tickets together, groups in order of first appearance.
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
