// I AM NOT DONE

// A function made inside another keeps access to the outer function's
// variables after the outer one returns. That is a closure, the lightest way
// to give a function private state. State kept at module level instead is
// shared by every caller.
//
//	function greeter(greeting: string) {
//		return (name: string) => `${greeting}, ${name}`;
//	}
//
// TODO:
//  1. Find where the count lives, and who shares it.
//  2. Give each limiter its own.
//
// Done when: `makeLimiter` returns limiters that each allow max calls, without
// sharing a count.
let count = 0;

/** Returns a function that allows the first `max` calls and refuses the rest. */
export function makeLimiter(max: number): () => boolean {
	return () => {
		if (count >= max) return false;
		count++;
		return true;
	};
}
