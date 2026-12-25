// The part of a URL after the ? is the query string: names and values, with &
// between them. Building it with a template literal breaks on the first value
// that contains &, =, # or a space: "rock & roll" becomes q=rock and a stray
// " roll" parameter, and "c#" loses everything after the #. The server gets
// a different search from the one the user typed. URL and URLSearchParams
// encode each value for you:
//
//	const url = new URL("/v1/orders", base);
//	url.searchParams.set("status", status);
//
// Done when: `search` sends any query, and the page number, to the server
// exactly as given.
export async function search(base: string, query: string, page: number): Promise<unknown> {
	const url = new URL("/search", base);
	url.searchParams.set("q", query);
	url.searchParams.set("page", String(page));
	const res = await fetch(url);
	if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
	return res.json();
}
