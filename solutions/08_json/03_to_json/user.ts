// JSON.stringify serialises every own enumerable field of an object, secrets
// included. A class that holds a secret has to control its own wire format,
// so it stays safe wherever the object ends up: a response body, a log line,
// or nested deep inside another value.
//
//	JSON.stringify({ order: { customer } }); // every field of customer
//
// Listing the fields to include (an allowlist) is safer than deleting the ones
// to hide, because a field added later stays private until someone adds it.
//
// Done when: a `User` serialises to only its id and email, wherever it sits
// inside the value given to JSON.stringify.
export class User {
	readonly id: string;
	readonly email: string;
	readonly passwordHash: string;

	constructor(id: string, email: string, passwordHash: string) {
		this.id = id;
		this.email = email;
		this.passwordHash = passwordHash;
	}

	toJSON(): { id: string; email: string } {
		return { id: this.id, email: this.email };
	}
}
