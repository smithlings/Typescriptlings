// I AM NOT DONE

// A constructor cannot return "this failed" except by throwing. When building
// a value can fail for ordinary reasons (bad user input), give the class a
// private constructor and a static factory that validates first:
//
//	class Slug {
//		private constructor(readonly value: string) {} // not erasable; see below
//		static parse(s: string): Slug | undefined { ... }
//	}
//
// This repo runs TypeScript by stripping types, so parameter properties like
// the one above are off. Declare the field, then assign it.
//
// Every Email in the program is then known to be valid, and functions that
// take an Email never check again.
//
// TODO:
//  1. Make the constructor private, so parse is the only way in.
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
