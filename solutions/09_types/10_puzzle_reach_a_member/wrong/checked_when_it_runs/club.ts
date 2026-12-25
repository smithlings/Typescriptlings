// Wrong: join throws for a member with neither, so the wrong call compiles and fails in front of a user
// Caught by: a call with neither does not compile
/** What the web form sends. A box that somebody left empty can arrive as "" or not at all. */
export interface Form {
	name: string;
	email?: string | undefined;
	phone?: string | undefined;
}

export interface Member {
	name: string;
	email?: string | undefined;
	phone?: string | undefined;
}

export function join(details: Member): Member {
	if (!details.email && !details.phone) throw new Error(`nobody can reach ${details.name}`);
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
