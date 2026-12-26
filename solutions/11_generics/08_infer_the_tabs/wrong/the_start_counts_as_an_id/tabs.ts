// Wrong: the compiler works out the ids from the list and from the start, so a wrong start becomes an id
// Caught by: the page starts with a tab from the list
export interface Tab<Id extends string> {
	id: Id;
	label: string;
}

export interface Page<Id extends string> {
	labels(): string[];
	current(): Id;
	show(id: Id): void;
}

export function tabs<Id extends string>(list: readonly Tab<Id>[], start: Id): Page<Id> {
	const known = (id: Id): Id => {
		if (!list.some((tab) => tab.id === id)) throw new RangeError(`there is no tab "${id}"`);
		return id;
	};
	let open = known(start);
	return {
		labels: () => list.map((tab) => tab.label),
		current: () => open,
		show: (id) => {
			open = known(id);
		},
	};
}
