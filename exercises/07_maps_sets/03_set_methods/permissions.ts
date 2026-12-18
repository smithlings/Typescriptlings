// I AM NOT DONE

// A Set holds each value once and answers has() in constant time. Since
// ES2025 it also has the set operations you would otherwise write by hand,
// and get wrong by hand:
//
//	a.union(b)  a.intersection(b)  a.difference(b)
//	a.isSubsetOf(b)  a.isSupersetOf(b)  a.isDisjointFrom(b)
//
// Each returns a new Set or a boolean and leaves both inputs alone.
//
// Done when: `missing` lists the required permissions a role was not
// granted, and `allowed` is true only when it was granted all of them.
export function missing(granted: ReadonlySet<string>, required: ReadonlySet<string>): Set<string> {
	return new Set([...required].filter((p) => granted.has(p)));
}

export function allowed(granted: ReadonlySet<string>, required: ReadonlySet<string>): boolean {
	return missing(required, granted).size === 0;
}
