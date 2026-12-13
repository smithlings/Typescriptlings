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
// carry unknown fields. That catches typos like { emial: ... }.
//
// TODO:
//  1. Fix the typo the compiler found in the object literal.
export interface Recipient {
	email: string;
	name?: string;
}

export function envelope(to: Recipient): string {
	return to.name === undefined ? to.email : `${to.name} <${to.email}>`;
}

export const adminEnvelope = envelope({ emial: "ops@example.com", name: "Ops" });
