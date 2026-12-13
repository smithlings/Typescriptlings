// I AM NOT DONE

// A closure captures a variable, not its value at the time. var is scoped to
// the whole function, so every callback made in a var loop shares one i and
// sees its final value. let and const in a for loop make a fresh binding per
// iteration.
//
//	for (let i = 0; i < 3; i++) later.push(() => i); // 0, 1, 2
//
// var has no place in new code. Where you meet it, this is the bug to look
// for.
//
// TODO:
//  1. Give each handler its own step number.
export function makeSteps(names: readonly string[]): (() => string)[] {
	const handlers: (() => string)[] = [];
	for (var i = 0; i < names.length; i++) {
		handlers.push(() => `step ${i + 1}: ${names[i]}`);
	}
	return handlers;
}
