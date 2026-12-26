// A parameter property declares and assigns a field from the constructor's
// parameter list:
//
//	constructor(private readonly db: Database) {}
//
// It saves lines, but it generates code (this.db = db), so Node cannot run
// it by deleting types, and erasableSyntaxOnly refuses it. Its `private` is
// also only a compile-time check: at runtime the field is an ordinary
// property that anyone can read and Object.keys lists. #private fields
// (chapter 06) are private at runtime too.
//
// Done when: token_issuer.ts runs under Node's type stripping, a
// `TokenIssuer` issues tokens with subject, key id and expiry, and an issuer
// shows no own enumerable keys at runtime.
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
