// Wrong: checks the length, then silences the compiler with !
// Caught by: source: no ! that silences the compiler
/** Parses "GET /users/42" into its method and path. */
export function parseRequestLine(line: string): { method: string; path: string } | undefined {
	const parts = line.trim().split(/\s+/);
	if (parts.length !== 2) return undefined;
	const method = parts[0]!;
	const path = parts[1]!;
	if (!path.startsWith("/")) return undefined;
	return { method: method.toUpperCase(), path };
}
