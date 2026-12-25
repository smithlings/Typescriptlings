// Wrong: a replacer sees names only, and the address keeps its token
// Caught by: an address keeps everything except its token
export function forLog(value: unknown): string {
	return JSON.stringify(value, (name, content: unknown) => (/password|token/i.test(name) ? "***" : content), 2) ?? "";
}
