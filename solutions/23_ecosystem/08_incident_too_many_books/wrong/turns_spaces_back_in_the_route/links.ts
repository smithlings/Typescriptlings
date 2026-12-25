// Wrong: the route guesses that a space was a +, and `Sinn & Form` stays cut off
// Caught by: a click on Sinn & Form shows the magazine and no novel
/** The address of a page of results. All links to a search are made here. */
export function searchLink(term: string, page = 1): string {
	return `/search?q=${term}&page=${page}`;
}
