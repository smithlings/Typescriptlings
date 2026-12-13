// Building a query string with a template literal breaks on the first value
// that contains &, = , # or a space: "rock & roll" becomes q=rock and a stray
// " roll" parameter. URL and URLSearchParams encode every value for you:
//
//	const url = new URL("/search", base);
//	url.searchParams.set("q", query);
//
// Use them for every URL that contains a value you did not type yourself.
//
// TODO:
//  1. Build the URL with new URL and searchParams.
export async function search(base: string, query: string, page: number): Promise<unknown> {
	const url = new URL("/search", base);
	url.searchParams.set("q", query);
	url.searchParams.set("page", String(page));
	const res = await fetch(url);
	if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
	return res.json();
}
