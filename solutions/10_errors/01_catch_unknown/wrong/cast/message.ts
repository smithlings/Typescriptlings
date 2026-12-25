// Wrong: casts to Error and reads .message, which crashes on a thrown undefined
// Caught by: thrown values that are not errors are described too
export function describeFailure(run: () => void): string {
	try {
		run();
		return "ok";
	} catch (err) {
		return `failed: ${(err as Error).message ?? err}`;
	}
}
