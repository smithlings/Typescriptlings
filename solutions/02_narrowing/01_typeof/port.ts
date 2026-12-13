// A union type says a value is one of several things. Before you use it,
// narrow it: check which one it is, and inside that branch TypeScript knows
// the narrower type.
//
//	function len(x: string | string[]) {
//		if (typeof x === "string") return 1; // x: string here
//		return x.length;                     // x: string[] here
//	}
//
// TODO:
//  1. Narrow port with typeof before treating it as a string.
/** A port from a config file, which may be written as 8080 or "8080". */
export function portNumber(port: number | string): number {
	if (typeof port === "number") return port;
	return Number(port);
}
