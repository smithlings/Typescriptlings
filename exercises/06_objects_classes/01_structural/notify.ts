// I AM NOT DONE

// TypeScript checks shapes, not names. Any value with the fields a type asks
// for fits it; nothing has to say "implements". This is like Go's implicit
// interfaces.
//
//	interface Named { name: string }
//	const user = { name: "Ada", role: "admin" };
//	greet(user); // fine: user has a name
//
// One exception: an object literal written straight into a typed spot may not
// carry unknown fields, so a misspelled field is caught where it is written
// instead of silently becoming "missing".
//
// TODO:
//  1. Read the compiler error about the admin envelope.
//
// Done when: `envelope` accepts any object with an email, and `adminEnvelope`
// is "Ops <ops@example.com>".
export interface Recipient {
	email: string;
	name?: string;
}

export function envelope(to: Recipient): string {
	return to.name === undefined ? to.email : `${to.name} <${to.email}>`;
}

export const adminEnvelope = envelope({ emial: "ops@example.com", name: "Ops" });
