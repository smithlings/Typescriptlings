// Wrong: the check is right, but a cast passes the raw texts on, so "" counts as an email
// Caught by: nothing silences the compiler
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

export function readForm(form: Form): Member | undefined {
	return form.email?.trim() || form.phone?.trim() ? (form as Member) : undefined;
}

export function reach(member: Member): string {
	return member.email === undefined ? member.phone : member.email;
}

export function callList(members: readonly Member[]): string[] {
	return members.flatMap(({ name, phone }) => (phone === undefined ? [] : [`${name}: ${phone}`]));
}
