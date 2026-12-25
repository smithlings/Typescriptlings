// Wrong: an id from a file is never checked
// Caught by: an id that is only known as text is checked when the page runs
export interface Tab<Id extends string> {
	id: Id;
	label: string;
}

export interface Page<Id extends string> {
	labels(): string[];
	current(): Id;
	show(id: Id): void;
}

export function tabs<Id extends string>(list: readonly Tab<Id>[], start: NoInfer<Id>): Page<Id> {
	let open = start;
	return {
		labels: () => list.map((tab) => tab.label),
		current: () => open,
		show: (id) => {
			open = id;
		},
	};
}
