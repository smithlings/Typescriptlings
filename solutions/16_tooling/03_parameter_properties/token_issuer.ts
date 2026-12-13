// A parameter property declares and assigns a field from the constructor's
// parameter list:
//
//	constructor(private readonly clock: Clock) {}
//
// It saves lines, but it generates code (this.clock = clock), so Node cannot
// run it by stripping types, and erasableSyntaxOnly refuses it. It also
// makes `private` look like protection when it is only a compile-time check.
//
// Declare the fields and assign them. Use #private fields, which are private
// at runtime too (chapter 06).
//
// TODO:
//  1. Replace the parameter properties with #private fields assigned in the
//     constructor.
export interface Clock {
	now(): number;
}

export class TokenIssuer {
	readonly #keyId: string;
	readonly #clock: Clock;
	readonly #ttlMs: number;

	constructor(keyId: string, clock: Clock, ttlMs: number) {
		this.#keyId = keyId;
		this.#clock = clock;
		this.#ttlMs = ttlMs;
	}

	issue(subject: string): { sub: string; kid: string; exp: number } {
		return { sub: subject, kid: this.#keyId, exp: this.#clock.now() + this.#ttlMs };
	}
}
