// I AM NOT DONE

// A function made inside another keeps access to the outer function's
// variables after the outer one returns. That is a closure, and it is the
// lightest way to give a function private state:
//
//	function counter() {
//		let n = 0;
//		return () => ++n;
//	}
//
// Each call to the outer function makes a fresh, separate set of variables.
//
// TODO:
//  1. Move count inside makeLimiter so each limiter has its own.
/** Returns a function that allows the first `max` calls and refuses the rest. */
let count = 0;

export function makeLimiter(max: number): () => boolean {
	return () => {
		if (count >= max) return false;
		count++;
		return true;
	};
}
