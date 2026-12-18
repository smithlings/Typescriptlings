// I AM NOT DONE

// A closure captures a variable, not its value at the time. var is scoped to
// the whole function, so every callback made in a var loop shares one
// variable and sees its final value.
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
