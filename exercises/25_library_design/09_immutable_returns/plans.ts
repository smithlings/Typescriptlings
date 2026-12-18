// I AM NOT DONE

// A library that returns its own array or object hands the caller a handle
// on its internals. The caller sorts the list for a dropdown, or sets a
// price to 0 for a preview, and every later caller in the process sees the
// change. Nothing in the caller's code looks wrong.
//
// Say in the return type that the value is not the caller's to change, so
// the compiler refuses the write. Then make it true at runtime too, for
// callers in plain JavaScript or behind a cast: hand out values that cannot
// be written, or copies that the caller may do what it likes with.
//
//	get tags(): readonly string[] { ... }
//
// Done when: no caller of `PlanCatalog` can change the catalog through what
// `list` or `get` returned, or through the array it was built from: not in
// TypeScript (the marked lines stay type errors), not at runtime.
export interface Plan {
	id: string;
	name: string;
	priceCents: number;
}

export class PlanCatalog {
	readonly #plans: Plan[];

	constructor(plans: Iterable<Plan>) {
		this.#plans = Array.from(plans);
	}

	list(): Plan[] {
		return this.#plans;
	}

	get(id: string): Plan | undefined {
		return this.#plans.find((plan) => plan.id === id);
	}
}
