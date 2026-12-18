// A union type says a value is one of several things. Before using it as one
// of them, narrow it: check which it is, and inside that branch TypeScript
// knows the narrower type. Without the check, the compiler stops you calling
// a string method on what may be a number.
//
//	function len(x: string | string[]) {
//		if (Array.isArray(x)) return x.length; // x: string[] here
//		return 1;                              // x: string here
//	}
//
// TODO:
//  1. Read the compile error on port.
//  2. Handle each member of the union in its own branch.
//
// Done when: `portNumber` turns both 8080 and "8443" into a number.
/** A port from a config file, which may be written as 8080 or "8080". */
export function portNumber(port: number | string): number {
	if (typeof port === "number") return port;
	return Number(port);
}
