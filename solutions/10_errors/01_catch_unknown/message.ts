// Anything can be thrown: an Error, a string, undefined. So in strict mode
// the catch variable is unknown, and reading .message on it does not
// compile. A library that throws a bare string would otherwise crash the
// very code that was meant to report the failure.
//
//	const reason: unknown = results[0];
//	if (Error.isError(reason)) console.log(reason.stack);
//
// Error.isError (ES2026) is true for real errors, even ones made in another
// realm such as a worker or an iframe, where instanceof Error is false.
//
// Done when: `describeFailure` returns "ok" on success, and "failed: <text>"
// for a thrown Error, a thrown string and anything else that is thrown.
export function describeFailure(run: () => void): string {
	try {
		run();
		return "ok";
	} catch (err) {
		return Error.isError(err) ? `failed: ${err.message}` : `failed: ${String(err)}`;
	}
}
