// A field named with # is private at runtime: no code outside the class can
// read or write it, not even through `as any` or a loop over its keys.
// TypeScript's `private` keyword is checked only by the compiler and is gone
// at runtime.
//
//	class Box { #size = 3; get size(): number { return this.#size; } }
//
// `get size()` is a getter: outside code reads `box.size` like a field, and
// cannot assign to it.
//
// Private state is how a class keeps a rule such as "the balance only changes
// through deposit and withdraw": if outside code can write it, nothing keeps
// the rule.
//
// TODO:
//  1. Keep the balance readable but out of reach of writes from outside.
//
// Done when: an `Account` balance changes only through deposit and withdraw,
// an outside write to `balanceCents` throws, and the account has no public keys.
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
