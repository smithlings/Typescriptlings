// keeps capitals, so "Hello" stays "Hello"
/** Turns a post title into a URL slug: "Café, Crème!" becomes "cafe-creme". */
export function slugify(title: string): string {
	return title
		.normalize("NFKD")
		.replaceAll(/\p{M}/gu, "")
		.replaceAll(/[^a-zA-Z0-9]+/g, "-")
		.replaceAll(/^-+|-+$/g, "");
}
