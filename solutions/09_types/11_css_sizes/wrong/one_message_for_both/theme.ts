// Wrong: one message for both fields, so the reader has to look for the wrong one
// Caught by: a wrong size in the file is refused, and the error says which one
/** The message is the same for both fields. */
export type Size = `${number}px` | `${number}rem`;
export interface Theme { gap: Size; title: Size }
export const css = (theme: Theme): string => `--gap: ${theme.gap};\n--title: ${theme.title};`;
const isSize = (value: unknown): value is Size => typeof value === "string" && /^\d+(\.\d+)?(px|rem)$/.test(value);
export function readTheme(text: string): Theme {
	const file: unknown = JSON.parse(text);
	return { gap: size(file, "gap"), title: size(file, "title") };
}
function size(file: unknown, field: "gap" | "title"): Size {
	const value = typeof file === "object" && file !== null ? Object.entries(file).find(([key]) => key === field)?.[1] : undefined;
	if (!isSize(value)) throw new Error("gap or title is no size");
	return value;
}
