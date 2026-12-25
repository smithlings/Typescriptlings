// Wrong: the links to the next and the last page are still made the old way
// Caught by: the second page and the way back belong to the same search
/** The address of a page of results. All links to a search are made here. */
export function searchLink(term: string, page = 1): string {
	return `/search?q=${term}&page=${page}`;
}
