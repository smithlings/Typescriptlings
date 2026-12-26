// Wrong: whoever gives both loses the phone number
// Caught by: somebody with both keeps both
/** What the web form sends. A box that somebody left empty can arrive as "" or not at all. */
export interface Form {
	name: string;
	email?: string | undefined;
	phone?: string | undefined;
}

export type Member = { name: string; email: string } | { name: string; phone: string };

export function join(details: Member): Member {
	return "email" in details ? { name: details.name, email: details.email } : { name: details.name, phone: details.phone };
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
	return "email" in member ? member.email : member.phone;
}

export function callList(members: readonly Member[]): string[] {
	return members.flatMap((member) => ("phone" in member ? [`${member.name}: ${member.phone}`] : []));
}
