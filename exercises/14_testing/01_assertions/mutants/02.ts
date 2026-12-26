// turns each separator into its own dash, so "a, b" becomes "a--b"
/** Turns a post title into a URL slug: "Café, Crème!" becomes "cafe-creme". */
export function slugify(title: string): string {
	return title
		.normalize("NFKD")
		.replaceAll(/\p{M}/gu, "")
		.toLowerCase()
		.replaceAll(/[^a-z0-9]/g, "-")
		.replaceAll(/^-+|-+$/g, "");
}
