// Wrong: `encodeURI` leaves +, & and # as they are
// Caught by: a click on C++ shows the books on C++ and no cookery
/** The address of a page of results. All links to a search are made here. */
export function searchLink(term: string, page = 1): string {
	return encodeURI(`/search?q=${term}&page=${page}`);
}
