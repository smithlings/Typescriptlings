// I AM NOT DONE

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
export function openTexts(files: Record<string, Record<string, string>>) {
	return function translate(language: string, text: string, values: Record<string, string | number> = {}): string {
		let result = files[language]?.[text] ?? text;
		for (const [name, value] of Object.entries(values)) result = result.replace(`{${name}}`, String(value));
		return result;
	};
}
