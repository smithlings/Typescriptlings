// I AM NOT DONE

// Functions are values. A function that takes or returns one lets you pass
// behaviour around instead of writing the same loop with one line changed:
//
//	const byPrice = (a: Item, b: Item) => a.price - b.price;
//	items.toSorted(byPrice);
//
// Type function values with an arrow type: (input: string) => string.
//
// TODO:
//  1. Give Step a type, so compose can call it.
//  2. Make compose run the steps in order, left to right.
export type Step = unknown;

export function compose(...steps: Step[]): Step {
	return (input) => steps.reduceRight((value, step) => step(value), input);
}

export const trim: Step = (s) => s.trim();
export const lower: Step = (s) => s.toLowerCase();
export const slug: Step = (s) => s.replaceAll(/[^a-z0-9]+/g, "-");
