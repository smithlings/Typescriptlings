/** The address of a page of results. All links to a search are made here. */
export function searchLink(term: string, page = 1): string {
	return `/search?q=${term}&page=${page}`;
}
