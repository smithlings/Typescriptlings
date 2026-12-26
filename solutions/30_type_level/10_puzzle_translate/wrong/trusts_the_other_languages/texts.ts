// Wrong: checks the first file, and believes the translators for the others
// Caught by: a place with a name that nobody has is found at the start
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
	const mistakes = Object.entries(files).slice(0, 1).flatMap(([language, file]) => mistakesIn(language, file));
	if (mistakes.length > 0) throw new Error(`the texts have ${mistakes.length} mistakes:\n${mistakes.join("\n")}`);
	const checked = files as Record<Language, Record<Text, string>>;

	return function translate<T extends Text>(language: Language, text: T, ...[values]: Rest<T>): string {
		const given = new Map<string, string | number>(Object.entries(values ?? {}));
		return checked[language][text].replace(PLACE, (place, name) => String(given.get(name) ?? place));
	};
}
