// A field named with # is private at runtime: no code outside the class can
// read or write it, not even through `as any` or a debugger-style loop over
// keys. TypeScript's `private` keyword is checked only by the compiler and
// is gone at runtime.
//
//	class Wallet { #balance = 0; get balance() { return this.#balance; } }
//
// Use #fields for state that must only change through methods that keep
// the rules, such as "the balance never goes negative".
//
// TODO:
//  1. Make the balance a #private field, readable through the getter only.
export class Account {
	#balanceCents = 0;

	get balanceCents(): number {
		return this.#balanceCents;
	}

	deposit(cents: number): void {
		if (cents <= 0) throw new RangeError("deposit must be positive");
		this.#balanceCents += cents;
	}

	withdraw(cents: number): void {
		if (cents > this.#balanceCents) throw new RangeError("insufficient funds");
		this.#balanceCents -= cents;
	}
}
