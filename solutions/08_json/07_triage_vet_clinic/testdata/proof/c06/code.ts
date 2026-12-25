interface Visit {
	owner: string;
	animal: string;
}

function byOwner(visits: readonly Visit[]): Map<string, Visit[]> {
	const groups = new Map<string, Visit[]>();
	for (const visit of visits) {
		if (!groups.has(visit.owner)) groups.set(visit.owner, []);
		groups.get(visit.owner)!.push(visit);
	}
	return groups;
}

export { byOwner };
