// I AM NOT DONE

// Strings in TypeScript come in three quotes. 'single' and "double" are the
// same thing. `Backticks` make a template literal, the only kind that fills in
// ${expressions}:
//
//	const url = `https://example.com/users/${id}`;
//
// Reach for a template literal whenever a string is built from values. It
// reads better than + and cannot forget a space.
//
// TODO:
//  1. Make greet fill in the name.
export function greet(name: string): string {
	return "Hello, ${name}!";
}
