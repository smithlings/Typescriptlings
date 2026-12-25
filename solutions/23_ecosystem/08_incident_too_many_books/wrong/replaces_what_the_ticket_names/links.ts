// Wrong: the next topic has another character
// Caught by: a click on any other topic shows the books with this topic
/** The address of a page of results. All links to a search are made here. */
export function searchLink(term: string, page = 1): string {
	const safe = term.replaceAll("+", "%2B").replaceAll("&", "%26").replaceAll("#", "%23");
	return `/search?q=${safe}&page=${page}`;
}
