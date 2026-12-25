// Wrong: the email of a Member can be undefined, so a member with only a name can be written
// Caught by: an object without email and phone is no member anywhere
/** What the web form sends. A box that somebody left empty can arrive as "" or not at all. */
export interface Form {
	name: string;
	email?: string | undefined;
	phone?: string | undefined;
}

type Reachable = { name: string; email: string; phone?: string | undefined } | { name: string; phone: string; email?: undefined };
export type Member = { name: string; email: string | undefined; phone?: string | undefined } | { name: string; phone: string | undefined; email?: undefined };

export function join(details: Reachable): Member {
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
	return member.email ?? member.phone ?? "";
}

export function callList(members: readonly Member[]): string[] {
	return members.flatMap(({ name, phone }) => (phone === undefined ? [] : [`${name}: ${phone}`]));
}
