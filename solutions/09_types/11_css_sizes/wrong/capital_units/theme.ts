// Wrong: "12PX" in a file is taken as a size, and the type says there is no such size
// Caught by: a wrong size in the file is refused, and the error says which one
/** "12PX" in a file gets through as a Size, which the type does not allow. */
export type Size = `${number}px` | `${number}rem`;
export interface Theme { gap: Size; title: Size }
export const css = (theme: Theme): string => `--gap: ${theme.gap};\n--title: ${theme.title};`;
const isSize = (value: unknown): value is Size => typeof value === "string" && /^\d+(\.\d+)?(px|rem)$/i.test(value);
export function readTheme(text: string): Theme {
	const file: unknown = JSON.parse(text);
	return { gap: size(file, "gap"), title: size(file, "title") };
}
function size(file: unknown, field: "gap" | "title"): Size {
	const value = typeof file === "object" && file !== null ? Object.entries(file).find(([key]) => key === field)?.[1] : undefined;
	if (!isSize(value)) throw new Error(`${field} is no size: ${JSON.stringify(value)}`);
	return value;
}
