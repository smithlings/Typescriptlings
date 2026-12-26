// Wrong: null and true are values, so a customer reads Hello null!
// Caught by: a call has to fit its text
const places = { greeting: ["name"], seats: ["count", "film"], closed: [] } as const;
type Places = typeof places;
type Text = keyof Places;
type Values<T extends Text> = Record<Places[T][number], string | number | boolean | null>;
type Rest<T extends Text> = Places[T]["length"] extends 0 ? [] : [values: Values<T>];

const PLACE = /\{([a-zA-Z]+)\}/g;
const placesIn = (text: string): string[] => [...new Set([...text.matchAll(PLACE)].map((m) => m[1] ?? ""))].sort();

export function openTexts<Language extends string>(files: Record<Language, unknown>) {
	const texts = new Map<string, string>();
	const wrong: string[] = [];
	for (const [language, file] of Object.entries(files)) {
		for (const [name, wanted] of Object.entries(places)) {
			const text: unknown = typeof file === "object" && file !== null ? Reflect.get(file, name) : undefined;
			if (typeof text !== "string") wrong.push(`${language}: ${name} is missing`);
			else if (placesIn(text).join() !== [...wanted].sort().join()) wrong.push(`${language}: ${name} has other places`);
			else texts.set(`${language}/${name}`, text);
		}
	}
	if (wrong.length > 0) throw new Error(wrong.join("\n"));
	return function translate<T extends Text>(language: Language, text: T, ...rest: Rest<T>): string {
		const values = new Map<string, unknown>(Object.entries(rest[0] ?? {}));
		return (texts.get(`${language}/${text}`) ?? "").replace(PLACE, (place, name) => String(values.get(name) ?? place));
	};
}
