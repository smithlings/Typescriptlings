// A function that takes unknown[] and returns unknown works for every array
// and throws the caller's type away: each call site then needs a cast, and a
// wrong cast compiles. With any the compiler stops checking the result at
// all. A type parameter carries the caller's type through, and the compiler
// fills it in from the argument:
//
//	function boxed<T>(value: T): { value: T }
//	boxed(8080).value; // number
//
// Two arguments that may have different types need a parameter each. One that
// appears only once in the signature is doing nothing: use the plain type.
//
// Done when: `first` and `firstOr` return the first element, typed:
//  - For an empty list, `first` gives undefined. `firstOr` gives the fallback
//    for an empty list and only then: null can be an element too.
//  - From numbers, `first` gives number | undefined.
//  - From numbers with the fallback null, `firstOr` gives number | null. The
//    fallback can have any type.
export function first<T>(items: readonly T[]): T | undefined {
	return items[0];
}

export function firstOr<T, F>(items: readonly T[], fallback: F): T | F {
	for (const item of items) return item;
	return fallback;
}
