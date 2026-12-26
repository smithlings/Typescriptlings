// Wrong: a list that is as const cannot be passed
// Caught by: a list that is as const works too
export interface Tab<Id extends string> {
	id: Id;
	label: string;
}

export interface Page<Id extends string> {
	labels(): string[];
	current(): Id;
	show(id: Id): void;
}

export function tabs<Id extends string>(list: Tab<Id>[], start: NoInfer<Id>): Page<Id> {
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
