// Anything can be thrown: an Error, a string, undefined. So in strict mode
// the catch variable is unknown, and you narrow it before use:
//
//	catch (err) {
//		const msg = Error.isError(err) ? err.message : String(err);
//	}
//
// Error.isError (ES2026) is true for real errors, even ones made in another
// realm such as a worker or an iframe, where instanceof Error is false.
//
// TODO:
//  1. Narrow err before reading message, and describe non-errors with String.
export function describeFailure(run: () => void): string {
	try {
		run();
		return "ok";
	} catch (err) {
		return Error.isError(err) ? `failed: ${err.message}` : `failed: ${String(err)}`;
	}
}
