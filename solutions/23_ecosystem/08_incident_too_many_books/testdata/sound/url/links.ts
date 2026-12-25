// Sound: sets the values on a URL, which is handy when an address already has some. It needs a host that nobody uses
export function searchLink(term: string, page = 1): string {
	const url = new URL("/search", "http://x");
	url.searchParams.set("page", String(page));
	url.searchParams.set("q", term);
	return url.pathname + url.search;
}
