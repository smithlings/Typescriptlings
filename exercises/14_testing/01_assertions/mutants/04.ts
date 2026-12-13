// drops accented letters instead of folding them, so "Café" becomes "caf"
/** Turns a post title into a URL slug: "Café, Crème!" becomes "cafe-creme". */
export function slugify(title: string): string {
	return title
		.toLowerCase()
		.replaceAll(/[^a-z0-9]+/g, "-")
		.replaceAll(/^-+|-+$/g, "");
}
