// A website builder saves the look of each site in a `Theme`: the gap between boxes and
// the size of the title. Last week a colleague wrote `gap: "12"`. A browser
// ignores a size without a unit, so all boxes stuck together, and nobody got an error.
//
// A type can describe how a text has to look. Between the braces stands a type:
//
//	type Seat = `row ${number}`; // "row 7" fits, "7" and "row x" do not
//
// Sites also have a theme file that people edit by hand. `readTheme` gets its text.
//
// Done when:
//  - in the code a `Theme` takes sizes in px and in rem, such as "12px" and "1.5rem".
//    "12", "12pt" and a variable of type `string` do not compile.
//  - `readTheme` returns the theme of a file. In a file a size is written with digits, if
//    needed a point and more digits, and then px or rem, with nothing else around it.
//    For any other value it throws an error that names this field and not the other. A file
//    that holds no object, such as `null`, throws as well.
//  - `css` returns the same text as before.
//  - your code has no `any`, no `as` and no `!`.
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
	const file: unknown = JSON.parse(text);
	const { gap, title }: { gap?: unknown; title?: unknown } = typeof file === "object" && file !== null ? file : {};
	return { gap: size("gap", gap), title: size("title", title) };
}
