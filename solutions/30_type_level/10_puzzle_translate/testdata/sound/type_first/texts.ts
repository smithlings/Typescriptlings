// Sound: an interface has the values of each text, and the list of places has to follow it
type Value = string | number;
interface Needs {
	greeting: { name: Value };
	seats: { count: Value; film: Value };
	closed: Record<never, Value>;
}
type Names<K extends keyof Needs> = { [T in K]: keyof Needs[T] }[K];
const PLACES: { [T in keyof Needs]: readonly (keyof Needs[T])[] } = { greeting: ["name"], seats: ["count", "film"], closed: [] };

function check(language: string, file: unknown, problems: string[]): Map<string, string> {
	const good = new Map<string, string>();
	const texts: Record<string, unknown> = { ...(typeof file === "object" ? file : null) };
	for (const [key, places] of Object.entries(PLACES)) {
		const text = texts[key];
		if (typeof text !== "string") {
			problems.push(`${language}.${key}: not a text`);
			continue;
		}
		const names = new Set(Array.from(text.matchAll(/{([A-Za-z]+)}/g), (match) => match[1]));
		if (names.size !== places.length || !places.every((place) => names.has(place))) problems.push(`${language}.${key}: wrong places`);
		good.set(key, text);
	}
	return good;
}

export function openTexts<L extends string>(files: { [Language in L]: unknown }) {
	const problems: string[] = [];
	const all = new Map<string, Map<string, string>>();
	for (const language in files) all.set(language, check(language, files[language], problems));
	if (problems.length > 0) throw new Error(problems.join("\n"));
	return function translate<K extends keyof Needs>(
		language: L,
		key: K,
		...rest: [Names<K>] extends [never] ? [] : [Record<Names<K>, Value>]
	): string {
		const values: Record<string, Value> = Object.assign({}, ...rest);
		return (all.get(language)?.get(key) ?? "").replace(/{([A-Za-z]+)}/g, (_, name: string) => `${values[name]}`);
	};
}
