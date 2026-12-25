// "Everybody in the club can be reached by email, by phone or both, but never
// by neither."
//
// So says the woman who runs a chess club. In November the hall had no heating.
// She wrote and called everybody, and one man stood in front of a locked door
// for an hour, because his entry had a name and nothing else. She wants that such
// an entry cannot be made: not by the web form, and not by the next person who
// works on this code.
//
// What a `Member` looks like is up to you.
//
// Done when:
//  - `join` takes a name with an email, a phone number or both. A call with
//    neither does not compile, and neither does a call with a `Form`.
//  - `readForm` returns a member, or undefined when nobody could reach that
//    person. Spaces around an email or a phone number do not count.
//  - `reach` returns the email if there is one, and the phone number otherwise.
//  - a `Member` with a name and nothing else does not compile, wherever it is written.
//  - `callList` has a line "Ida: 0151 234" for everyone with a phone number.
//  - your code has no `any`, no `as` and no `!`.
/** What the web form sends. A box that somebody left empty can arrive as "" or not at all. */
export interface Form {
	name: string;
	email?: string | undefined;
	phone?: string | undefined;
}

export type Member = { name: string; email: string; phone?: string | undefined } | { name: string; phone: string; email?: undefined };

export function join(details: Member): Member {
	return details;
}

export function readForm(form: Form): Member | undefined {
	const { name } = form;
	const email = form.email?.trim();
	const phone = form.phone?.trim();
	if (email) return join({ name, email, phone: phone || undefined });
	if (phone) return join({ name, phone });
	return undefined;
}

export function reach(member: Member): string {
	return member.email === undefined ? member.phone : member.email;
}

export function callList(members: readonly Member[]): string[] {
	return members.flatMap(({ name, phone }) => (phone === undefined ? [] : [`${name}: ${phone}`]));
}
