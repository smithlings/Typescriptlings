// Wrong: join and reach are strict, but Member itself still allows { name: "Noor" }, and the call list takes it
// Caught by: an object without email and phone is no member anywhere
export interface Form { name: string; email?: string | undefined; phone?: string | undefined }
type Reachable = { name: string; email: string; phone?: string | undefined } | { name: string; email?: undefined; phone: string };
export const join = (details: Reachable): Reachable => details;
export function readForm(form: Form): Reachable | undefined {
	const name = form.name;
	const email = form.email?.trim() || undefined;
	const phone = form.phone?.trim() || undefined;
	if (email !== undefined) return { name, email, phone };
	return phone === undefined ? undefined : { name, phone };
}
export const reach = (member: Reachable): string => member.email ?? member.phone;
/** join and reach are strict, but Member itself still allows { name: "Noor" }, and the call list takes it. */
export type Member = Form;
export const callList = (members: readonly Member[]): string[] => members.flatMap((m) => (m.phone === undefined ? [] : [`${m.name}: ${m.phone}`]));
