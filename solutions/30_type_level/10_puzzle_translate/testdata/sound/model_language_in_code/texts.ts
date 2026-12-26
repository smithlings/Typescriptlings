// Sound: one language is written in the code, and the types and the check take the places from it
const MODEL = { greeting: "Hello {name}!", seats: "{count} seats for {film}", closed: "Closed today" } as const;
type Text = keyof typeof MODEL;
type Places<T extends string> = T extends `${string}{${infer Name}}${infer Rest}` ? Name | Places<Rest> : never;
type Arguments<T extends Text> = [Places<(typeof MODEL)[T]>] extends [never]
	? [language: string, text: T]
	: [language: string, text: T, values: { [Name in Places<(typeof MODEL)[T]>]: string | number }];

/** The text cut at its places: words and names take turns. */
const cut = (text: string): string[] => text.split(/\{([a-zA-Z]+)\}/);
const names = (text: string): string =>
	[...new Set(cut(text).filter((_, i) => i % 2 === 1))].toSorted((a, b) => a.localeCompare(b)).join(", ");

export function openTexts<const Files extends Record<string, unknown>>(files: Files) {
	const ready = new Map<string, string[]>();
	const wrong: string[] = [];
	for (const [language, file] of Object.entries(files)) {
		const texts = new Map<string, unknown>(Object.entries(file ?? {}));
		for (const [text, model] of Object.entries(MODEL)) {
			const found = texts.get(text);
			if (typeof found !== "string") wrong.push(`${text} in ${language}.json is no text`);
			else if (names(found) !== names(model)) wrong.push(`${text} in ${language}.json has {${names(found)}}`);
			else ready.set(`${language}/${text}`, cut(found));
		}
	}
	if (wrong.length) throw new TypeError(wrong.join("; "));

	return <T extends Text>(...[language, text, values]: Arguments<T> & [language: keyof Files & string, ...unknown[]]): string => {
		const all = new Map<string, string | number>(Object.entries(values ?? {}));
		return (ready.get(`${language}/${text}`) ?? []).map((part, i) => (i % 2 === 1 ? all.get(part) : part)).join("");
	};
}
