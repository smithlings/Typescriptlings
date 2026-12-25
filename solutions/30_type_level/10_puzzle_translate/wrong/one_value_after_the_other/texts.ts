// Wrong: puts in one value after the other, and looks into the values too
// Caught by: a value arrives as it is
/** The texts of the program, and the places that each of them has in every language. */
const TEXTS = { greeting: ["name"], seats: ["count", "film"], closed: [] } as const;

type Text = keyof typeof TEXTS;
type Values<T extends Text> = Record<(typeof TEXTS)[T][number], string | number>;
/** The arguments after the text: none, if it has no places. */
type Rest<T extends Text> = (typeof TEXTS)[T]["length"] extends 0 ? [] : [values: Values<T>];

const PLACE = /\{([a-z]+)\}/gi;

function mistakesIn(language: string, file: unknown): string[] {
	return Object.entries(TEXTS).flatMap(([text, places]) => {
		const written: unknown = typeof file === "object" && file !== null ? Reflect.get(file, text) : undefined;
		if (typeof written !== "string") return [`${language}: ${text} is missing`];
		const found = new Set([...written.matchAll(PLACE)].map(([, name = ""]) => name));
		const wanted = new Set<string>(places);
		return [
			...[...found.difference(wanted)].map((name) => `${language}: nobody has a value for {${name}} in ${text}`),
			...[...wanted.difference(found)].map((name) => `${language}: ${text} has no {${name}}`),
		];
	});
}

export function openTexts<Language extends string>(files: Record<Language, unknown>) {
	const mistakes = Object.entries(files).flatMap(([language, file]) => mistakesIn(language, file));
	if (mistakes.length > 0) throw new Error(`the texts have ${mistakes.length} mistakes:\n${mistakes.join("\n")}`);
	const checked = files as Record<Language, Record<Text, string>>;

	return function translate<T extends Text>(language: Language, text: T, ...[values]: Rest<T>): string {
		const given = new Map<string, string | number>(Object.entries(values ?? {}));
		let result = checked[language][text];
		for (const [name, value] of given) result = result.replaceAll(`{${name}}`, () => String(value));
		return result;
	};
}
