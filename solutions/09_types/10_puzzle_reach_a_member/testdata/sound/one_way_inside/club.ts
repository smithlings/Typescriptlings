// Sound: the name stands once, joined with the ways to be reached. The price is the `?? ""` in `reach`
export interface Form {
	name: string;
	email?: string | undefined;
	phone?: string | undefined;
}
type Atleast = { email: string; phone?: string } | { email?: string; phone: string };
export type Member = { name: string } & Atleast;
export const join = (details: Member): Member => details;
export function readForm({ name, email = "", phone = "" }: Form): Member | undefined {
	const [mail, number] = [email.trim(), phone.trim()];
	if (mail !== "" && number !== "") return { name, email: mail, phone: number };
	if (mail !== "") return { name, email: mail };
	return number !== "" ? { name, phone: number } : undefined;
}
export const reach = (member: Member): string => (member.email !== undefined ? member.email : (member.phone ?? ""));
export const callList = (members: readonly Member[]): string[] => members.filter((m) => m.phone).map((m) => `${m.name}: ${m.phone}`);
