// I AM NOT DONE

// A function can use a variable from outside it. It then keeps the variable
// itself, not the value of that moment, and is called a closure. `var` makes
// one variable for the whole function, however often a loop runs.
//
// `() => string` is the type of a function that takes nothing and returns
// text, and `(() => string)[]` is an array of such functions.
//
//	const later: (() => string)[] = [];
//	for (const name of ["a", "b"]) later.push(() => name); // "a", then "b"
//
// var has no place in new code. Where you meet it, this is the bug to look
// for.
//
// TODO:
//  1. Give each handler its own step number.
//
// Done when: `makeSteps` returns handlers that each report their own step.
export function makeSteps(names: readonly string[]): (() => string)[] {
	const handlers: (() => string)[] = [];
	for (var i = 0; i < names.length; i++) {
		handlers.push(() => `step ${i + 1}: ${names[i]}`);
	}
	return handlers;
}
