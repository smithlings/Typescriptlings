// "withRetry(fn) works for any async function, and callers see no difference."
//
// The database of a library fails now and then, and the next try works. The
// version here was written for one function with one argument. Since then a
// colleague has put it around everything, and complains: the editor refuses calls
// that were fine before, and `shelf.count` crashes.
//
// Two pieces that you may not know. `(...args: never[]) => void` is a type that fits any
// function, whatever it takes, because nobody can call it. And a function can take the
// object in front of the dot and hand it on:
//
//	function again(this: unknown, ...args: never[]) {
//		return fn.apply(this, args); // like fn(...args), with this `this`
//	}
//
// How you put them together is up to you.
//
// Done when: `withRetry(fn)` returns a function that:
//  - calls `fn` until its promise is fulfilled, three times at most. A call fails if its
//    promise is rejected, with an Error or with anything else, and also if `fn` throws
//    before there is a promise. If the third call fails too, the caller gets its error.
//  - can be called in all the ways in which `fn` can be called, and in no other. So
//    overloads, type parameters and a typed `this` are still there.
//  - calls `fn` with the `this` that it was called with.
//  - has all fields that `fn` has, such as `findBook.table`.
// A function that returns no promise does not compile as an argument. Your code has no
// `any` and no `!`, and at most one cast, such as `as unknown as T`, inside `withRetry`.
type AsyncFunction = (...args: never[]) => Promise<unknown>;

export function withRetry<F extends AsyncFunction>(fn: F): F {
	async function again(this: unknown, ...args: never[]): Promise<unknown> {
		for (let left = 2; left > 0; left--) {
			try {
				return await fn.apply(this, args);
			} catch {
				// The next try may work.
			}
		}
		return fn.apply(this, args);
	}
	return Object.assign(again, fn) as unknown as F;
}
