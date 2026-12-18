// I AM NOT DONE

// A constructor cannot return "this failed" except by throwing. When building
// a value can fail for ordinary reasons (bad user input), give the class a
// factory that validates first, and make sure nothing can skip it:
//
//	class Slug {
//		static parse(s: string): Slug | undefined { ... }
//	}
//
// This repo runs TypeScript by stripping types, so constructor parameter
// properties are off. Declare the field, then assign it.
//
// If every Email in the program came through the check, functions that take
// an Email never check again.
//
// TODO:
//  1. Close the way around the validation.
//
// Done when: `Email` values come only from `Email.parse`, which normalises
// valid addresses and returns undefined for invalid ones.
export class Email {
	readonly address: string;

	constructor(address: string) {
		this.address = address;
	}

	static parse(input: string): Email | undefined {
		const address = input.trim().toLowerCase();
		return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address) ? new Email(address) : undefined;
	}
}
