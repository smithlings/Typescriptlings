// The settings page of a radio app has tabs. The first argument lists them, and
// the second one says which tab is open at the start:
//
//	const page = tabs([{ id: "sound", label: "Sound" }, { id: "light", label: "Light" }], "sound");
//	page.show("light");
//
// Last week somebody renamed "light" to "display" in the list and forgot the calls.
// Everything compiled, and the page stayed empty. The ids are right there in the
// code, so the compiler could have said it.
//
// Some lists come from a file. Then the compiler only knows that an id is text.
//
// Done when: for `tabs`,
//  - a start or a show() with an id that is not in the list does not compile, and
//    current() returns one of the ids. Nobody has to write the ids a second time.
//  - a list that is `as const` works as well.
//  - when the ids are only known as text, every text compiles, and an id that is not
//    in the list throws a RangeError that names it. The open tab stays open.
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
