// Wrong: `URLSearchParams` encodes on its own, and the page looks for C%2B%2B
// Caught by: a click on C++ shows the books on C++ and no cookery
/** The address of a page of results. All links to a search are made here. */
export function searchLink(term: string, page = 1): string {
	return `/search?${new URLSearchParams({ q: encodeURIComponent(term), page: String(page) })}`;
}
