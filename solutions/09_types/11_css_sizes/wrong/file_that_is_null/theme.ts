// Wrong: makes up a theme for a file that is null
// Caught by: a file without an object is refused
type Size = `${number}px` | `${number}rem`;

/** The look of a site. Both fields are sizes. */
export interface Theme {
	gap: Size;
	title: Size;
}

export function css(theme: Theme): string {
	return `--gap: ${theme.gap};\n--title: ${theme.title};`;
}

/** The type also takes "12 px" and "1e3px", so this asks for more. */
const isSize = (value: unknown): value is Size => typeof value === "string" && /^\d+(\.\d+)?(px|rem)$/.test(value);

function size(field: string, value: unknown): Size {
	if (isSize(value)) return value;
	throw new Error(`${field} has to be a size such as "12px" or "1.5rem", got ${JSON.stringify(value)}`);
}

/** Reads a theme file, such as {"gap":"12px","title":"2rem"}. */
export function readTheme(text: string): Theme {
	const file: { gap?: unknown; title?: unknown } | null = JSON.parse(text);
	if (file === null) return { gap: "0px", title: "1rem" };
	const { gap, title } = file;
	return { gap: size("gap", gap), title: size("title", title) };
}
