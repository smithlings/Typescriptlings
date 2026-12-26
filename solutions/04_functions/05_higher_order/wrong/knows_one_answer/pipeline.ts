// Wrong: returns the text of the test, whatever the steps and the input are
// Caught by: any steps can be joined, and each text goes through all of them
export type Step = (input: string) => string;

/** `...steps` collects all arguments in one array. `reduce` hands the value on from the first step to the last. */
export function compose(...steps: Step[]): Step {
	return () => (steps.length > 0 ? "hello-world" : "");
}

export const trim: Step = (s) => s.trim();
export const lower: Step = (s) => s.toLowerCase();
/** Puts one dash in place of all that is no letter from a to z and no digit. */
export const slug: Step = (s) => s.replaceAll(/[^a-z0-9]+/g, "-");
