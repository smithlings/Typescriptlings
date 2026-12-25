// Wrong: with any, a number goes in and nobody knows what comes out
// Caught by: pipeline.test.ts TS2578
export type Step = (input: any) => any;

/** `...steps` collects all arguments in one array. `reduce` hands the value on from the first step to the last. */
export function compose(...steps: Step[]): Step {
	return (input) => steps.reduce((value, step) => step(value), input);
}

export const trim: Step = (s) => s.trim();
export const lower: Step = (s) => s.toLowerCase();
/** Puts one dash in place of all that is no letter from a to z and no digit. */
export const slug: Step = (s) => s.replaceAll(/[^a-z0-9]+/g, "-");
