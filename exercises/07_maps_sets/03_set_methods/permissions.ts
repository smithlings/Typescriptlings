// I AM NOT DONE

// A Set holds each value once and answers has() in constant time. Since
// ES2025 it also has the set operations you would otherwise write by hand:
//
//	a.union(b)  a.intersection(b)  a.difference(b)
//	a.isSubsetOf(b)  a.isSupersetOf(b)  a.isDisjointFrom(b)
//
// Each returns a new Set and leaves both inputs alone.
//
// TODO:
//  1. Use the Set methods to find what a role is missing and whether it is
//     allowed.
export function missing(granted: ReadonlySet<string>, required: ReadonlySet<string>): Set<string> {
	return new Set([...required].filter((p) => granted.has(p)));
}

export function allowed(granted: ReadonlySet<string>, required: ReadonlySet<string>): boolean {
	return missing(required, granted).size === 0;
}
