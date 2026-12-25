// Wrong: the type is right, and readTheme hands over whatever stands in the file
// Caught by: a wrong size in the file is refused, and the error says which one
type Size = `${number}px` | `${number}rem`;

/** The look of a site. Both fields are sizes. */
export interface Theme {
	gap: Size;
	title: Size;
}

export function css(theme: Theme): string {
	return `--gap: ${theme.gap};\n--title: ${theme.title};`;
}

/** Reads a theme file, such as {"gap":"12px","title":"2rem"}. */
export function readTheme(text: string): Theme {
	return JSON.parse(text);
}
