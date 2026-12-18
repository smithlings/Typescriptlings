// I AM NOT DONE

// A function that takes unknown[] and returns unknown works for every array
// and throws the caller's type away: each call site then needs a cast, and a
// wrong cast compiles. A type parameter carries the caller's type through,
// and the compiler fills it in from the argument:
//
//	function boxed<T>(value: T): { value: T }
//	boxed(8080).value; // number
//
// A type parameter that appears only once in the signature is doing nothing:
// use the plain type there.
//
// Done when: `first` returns the first element, or undefined for an empty
// list, typed as the element's type: numbers give number | undefined.
export function first(items: readonly unknown[]): unknown {
	return items[0];
}
