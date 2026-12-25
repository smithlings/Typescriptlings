// Wrong: an empty box arrives as "", and that is taken for an email
// Caught by: a form becomes a member if there is a way to reach that person
/** What the web form sends. A box that somebody left empty can arrive as "" or not at all. */
export interface Form {
	name: string;
	email?: string | undefined;
	phone?: string | undefined;
}

export type Member =
	| { name: string; email: string; phone?: string | undefined }
	| { name: string; phone: string; email?: undefined };

export function join(details: Member): Member {
	return details;
}

export function readForm({ name, email, phone }: Form): Member | undefined {
	if (email !== undefined) return join({ name, email, phone });
	if (phone !== undefined) return join({ name, phone });
	return undefined;
}

export function reach(member: Member): string {
	return member.email === undefined ? member.phone : member.email;
}

export function callList(members: readonly Member[]): string[] {
	return members.flatMap(({ name, phone }) => (phone === undefined ? [] : [`${name}: ${phone}`]));
}
