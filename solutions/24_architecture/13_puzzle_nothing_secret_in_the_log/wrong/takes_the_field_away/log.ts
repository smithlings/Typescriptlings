// Wrong: only the field at the top goes
// Caught by: the names in the shop: newPassword, X-Api-Token, PASSWORD
export function forLog(value: unknown): string {
	if (typeof value !== "object" || value === null) return String(value);
	const copy: Record<string, unknown> = { ...value };
	delete copy.password;
	return JSON.stringify(copy, null, 2);
}
