interface Work {
	title: string;
	room: string;
}

function groupBy<T>(items: readonly T[], key: (item: T) => string): Record<string, T[]> {
	const groups: Record<string, T[]> = {};
	for (const item of items) (groups[key(item)] ??= []).push(item);
	return groups;
}

function roomText(works: readonly Work[], room: string): string {
	const here = groupBy(works, (work) => work.room)[room]!;
	return here.length === 0 ? "Nothing here at the moment" : here.map((work) => work.title).join(", ");
}

export { roomText };
