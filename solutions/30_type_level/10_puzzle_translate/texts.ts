// "translate("en", "greeting", { name }): the texts are in one JSON file for each language, and a
// missing or misspelled value never reaches a customer."
//
// The site of a cinema has a file en.json, a file de.json and more to come. Translators write
// them, and the program reads them when it starts. In a text, {name} is a place for a value: a
// name in curly brackets, of letters from a to z, small or capital. Last week a customer read "Hallo {vorname}!".
//
// The program uses three texts:
//
//	greeting   with the value name             "Hello {name}!"
//	seats      with the values count and film  "{count} seats for {film}"
//	closed     without values                  "Closed today"
//
// Done when: `openTexts(files)` takes the parsed files, one for each language, and:
//  - it throws one Error if a language lacks a text, if a text is no text, or if it does not have
//    exactly the places of the list above (each can occur more than once). The message names every
//    mistake in all files, with the language and the text. Texts that are not in the list do not matter.
//  - otherwise it returns `translate(language, text, values)`. Each value is put into its places as
//    it is, whatever characters it has. The rest of the text stays as it is.
//  - a call with a language that is not in `files`, with an unknown text, or with a missing, wrong
//    or extra value does not compile. A text without values is asked for without them.
//  - a value is a text or a number, and your code has no `any`, no `!` and at most one `as` besides `as const`.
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
		return checked[language][text].replace(PLACE, (place, name) => String(given.get(name) ?? place));
	};
}
