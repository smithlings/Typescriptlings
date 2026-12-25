// Sound: takes number and unit out of the text and builds the size again, so the compiler checks it and believes no predicate. The size is the same and its text may not be: "1.50rem" comes back as "1.5rem"
type Unit = "px" | "rem";
export type Size = `${number}${Unit}`;
export type Theme = Record<"gap" | "title", Size>;
export const css = (theme: Theme): string => `--gap: ${theme.gap};\n--title: ${theme.title};`;
function size(value: unknown, field: string): Size {
	const [, digits, unit] = typeof value === "string" ? (/^(\d+(?:\.\d+)?)(px|rem)$/.exec(value) ?? []) : [];
	if (digits !== undefined && (unit === "px" || unit === "rem")) return `${Number(digits)}${unit}`;
	throw new TypeError(`the field ${field} is no size`);
}
export function readTheme(text: string): Theme {
	const file: { gap?: unknown; title?: unknown } | null = JSON.parse(text);
	return { gap: size(file?.gap, "gap"), title: size(file?.title, "title") };
}
