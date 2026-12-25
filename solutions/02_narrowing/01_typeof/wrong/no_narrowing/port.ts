// Wrong: converts the union in one go and never narrows it
// Caught by: source: number and string each have their own branch
/** A port from a config file, which may be written as 8080 or "8080". */
export function portNumber(port: number | string): number {
	return Number(port);
}
