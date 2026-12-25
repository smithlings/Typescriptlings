// Sound: a loop hands the value on, without reduce
export type Step = (input: string) => string;

/** `...steps` collects all arguments in one array. `reduce` hands the value on from the first step to the last. */
export function compose(...steps: Step[]): Step {
	return (input) => {
		let value = input;
		for (const step of steps) value = step(value);
		return value;
	};
}

export const trim: Step = (s) => s.trim();
export const lower: Step = (s) => s.toLowerCase();
/** Puts one dash in place of all that is no letter from a to z and no digit. */
export const slug: Step = (s) => s.replaceAll(/[^a-z0-9]+/g, "-");
