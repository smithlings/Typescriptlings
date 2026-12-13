// JSON.stringify calls toJSON() on any object that has one, and serialises
// what it returns. A class can use it to control its own wire format, so
// secrets never reach a response no matter who calls stringify:
//
//	toJSON() { return { id: this.id, name: this.name }; }
//
// Listing the fields to include (an allowlist) is safer than deleting the ones
// to hide, because a field added later stays private until someone adds it.
//
// TODO:
//  1. Add a toJSON that keeps only id and email.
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
