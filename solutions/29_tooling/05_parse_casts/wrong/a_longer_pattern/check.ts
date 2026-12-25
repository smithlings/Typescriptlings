// Wrong: blanks out comments and strings and then searches, but a pattern cannot count brackets
// Caught by: every JSON.parse result cast to a type is found, and nothing else
export interface Finding {
	file: string;
	/** 1-based line of the JSON.parse call. */
	line: number;
}

export interface Input {
	file: string;
	text: string;
}

export function findUncheckedParses(inputs: readonly Input[]): Finding[] {
	return inputs.flatMap(({ file, text }) => {
		const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*|"[^"\n]*"/g, (m) => m.replace(/[^\n]/g, " "));
		const hits = code.matchAll(/(?<!\w)JSON\.parse\([^()]*\)\s*\)?\s*as\s+(?!unknown\b(?!\s+as))|(?<=>)JSON\.parse/g);
		return [...hits].map((m) => ({ file, line: code.slice(0, m.index).split("\n").length }));
	});
}
