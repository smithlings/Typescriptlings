// Wrong: reads the places from the type of a text, and a file has only `string`
// Caught by: a call has to fit its text
type Places<T extends string> = T extends `${string}{${infer Name}}${infer Rest}` ? Name | Places<Rest> : never;

const example = { greeting: "Hello {name}!", seats: "{count} seats for {film}", closed: "Closed today" };
type Text = keyof typeof example;
const PLACE = /\{([a-z]+)\}/gi;
const placesOf = (text: string): string[] => [...new Set([...text.matchAll(PLACE)].map(([, name = ""]) => name))].sort();

export function openTexts<Language extends string>(files: Record<Language, unknown>) {
	const texts = new Map<string, string>();
	const mistakes: string[] = [];
	for (const [language, file] of Object.entries(files))
		for (const [text, model] of Object.entries(example)) {
			const written: unknown = Object(file)[text];
			if (typeof written === "string" && `${placesOf(written)}` === `${placesOf(model)}`) texts.set(`${language} ${text}`, written);
			else mistakes.push(`${language}: ${text}`);
		}
	if (mistakes.length > 0) throw new Error(mistakes.join("\n"));
	return <T extends Text>(language: Language, text: T, values?: Record<Places<(typeof example)[T]>, string | number>): string => {
		const given = new Map<string, string | number>(Object.entries(values ?? {}));
		return (texts.get(`${language} ${text}`) ?? "").replace(PLACE, (place, name) => String(given.get(name) ?? place));
	};
}
