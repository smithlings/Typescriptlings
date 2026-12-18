// I AM NOT DONE

// Functions are values. A function that takes or returns one lets you pass
// behaviour around instead of writing the same loop with one line changed:
//
//	const byPrice = (a: Item, b: Item) => a.price - b.price;
//	items.toSorted(byPrice);
//
// Type a function value with an arrow type, such as (n: number) => boolean. A
// value typed unknown cannot be called.
//
// TODO:
//  1. Give Step a type that says what each step takes and returns.
//  2. Make compose run the steps in the order they are listed.
//
// Done when: `compose(trim, lower, slug)` turns "  Hello World  " into
// "hello-world", with `trim`, `lower` and `slug` all typed as Step.
export type Step = unknown;

export function compose(...steps: Step[]): Step {
	return (input) => steps.reduceRight((value, step) => step(value), input);
}

export const trim: Step = (s) => s.trim();
export const lower: Step = (s) => s.toLowerCase();
export const slug: Step = (s) => s.replaceAll(/[^a-z0-9]+/g, "-");
