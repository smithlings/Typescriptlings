// A union type says a value is one of several things. Before using it as one
// of them, narrow it: check which it is, and inside that branch TypeScript
// knows the narrower type. Without the check, the compiler stops you calling
// a string method on what may be a number.
//
// `typeof x` gives the kind of a value as text: "string", "number", "boolean".
//
//	function show(x: boolean | string[]): string {
//		if (typeof x === "boolean") return x ? "yes" : "no"; // x: boolean here
//		return x.join(", ");                                 // x: string[] here
//	}
//
// TODO:
//  1. Read the compile error on port.
//  2. Handle each member of the union in its own branch.
//
// Done when: `portNumber` turns both 8080 and "8443" into a number, with a
// branch for each type.
/** A port from a config file, which may be written as 8080 or "8080". */
export function portNumber(port: number | string): number {
	if (typeof port === "number") return port;
	return Number(port);
}
