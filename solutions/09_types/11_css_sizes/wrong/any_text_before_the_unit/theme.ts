// Wrong: "bigpx" and "px" are sizes for this type
// Caught by: a size without a known unit does not compile
/** "bigpx", "px" and "calc(12px" compile in the code. */
export type Size = `${string}px` | `${string}rem`;
export interface Theme { gap: Size; title: Size }
export const css = (theme: Theme): string => `--gap: ${theme.gap};\n--title: ${theme.title};`;
const isSize = (value: unknown): value is Size => typeof value === "string" && /^\d+(\.\d+)?(px|rem)$/.test(value);
export function readTheme(text: string): Theme {
	const file: unknown = JSON.parse(text);
	return { gap: size(file, "gap"), title: size(file, "title") };
}
function size(file: unknown, field: "gap" | "title"): Size {
	const value = typeof file === "object" && file !== null ? Object.entries(file).find(([key]) => key === field)?.[1] : undefined;
	if (!isSize(value)) throw new Error(`${field} is no size: ${JSON.stringify(value)}`);
	return value;
}
