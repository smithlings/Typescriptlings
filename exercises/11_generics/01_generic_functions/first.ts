// I AM NOT DONE

// A type parameter lets one function keep the caller's type instead of
// flattening everything to unknown. The compiler fills it in from the
// argument, so callers never write it:
//
//	function last<T>(items: readonly T[]): T | undefined {
//		return items.at(-1);
//	}
//	last(["a", "b"]); // string | undefined
//
// Reach for a type parameter when the output type depends on the input
// type. If it appears only once in the signature, it is doing nothing: use
// the plain type.
//
// TODO:
//  1. Give first a type parameter so the result has the element's type.
export function first(items: readonly unknown[]): unknown {
	return items[0];
}
