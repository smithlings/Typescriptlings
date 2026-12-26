// I AM NOT DONE

// Strings come in three quotes. 'single' and "double" are the same thing.
// `Backticks` make a template literal, the only kind that fills in
// ${expressions}. Building strings with + is where missing spaces and stray
// "undefined"s come from.
//
//	const url = `https://example.com/users/${id}`;
//
// A type stands after a colon. `greet` below takes a name, which is text, and
// the second `: string` says that it returns text. `export` lets other files
// use it, here the test.
//
// TODO:
//  1. Find out why the name never shows up in the greeting.
//
// Done when: `greet` returns "Hello, Ada!" for "Ada".
export function greet(name: string): string {
	return "Hello, ${name}!";
}
