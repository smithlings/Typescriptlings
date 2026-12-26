// Sound: encodes the one value that can hold anything and leaves the address readable as a template. The next value has to be encoded by hand again
export function searchLink(term: string, page = 1): string {
	return `/search?q=${encodeURIComponent(term)}&page=${page}`;
}
