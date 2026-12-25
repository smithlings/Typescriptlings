// I AM NOT DONE

// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// An app for gardeners keeps a `Plan` as a text file. `save` returns the text,
// and `load` reads it again. Only this app and its version for tablets write such
// files, so `load` may trust what it finds. The file is JSON with the names of the
// fields as they are in `Plan`:
//
//	{"name":"Shed","beds":[{"name":"North","width":1.2,"plants":[{"name":"Leek","count":12}]}]}
//
// Done when: `save` and `load` pass the tests of every stage. A `Plan` that was
// saved comes back the same, `save` changes nothing in it, and files from
// earlier stages can still be opened.
export interface Plant {
	name: string;
	count: number;
}

export interface Bed {
	name: string;
	/** In metres. */
	width: number;
	plants: Plant[];
}

export interface Plan {
	name: string;
	beds: Bed[];
}

export function save(plan: Plan): string {
	throw new Error(`save is not written yet (${plan.name})`);
}

export function load(text: string): Plan {
	throw new Error(`load is not written yet (${text.length} characters)`);
}
