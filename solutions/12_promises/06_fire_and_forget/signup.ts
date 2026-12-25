// Calling an async function without await starts it and does not wait. If it
// then rejects, nobody is listening: Node reports an unhandled rejection and,
// by default, exits the process. A failing audit call can take down the whole
// server.
//
//	void sendWelcomeEmail(user); // started, and nobody hears if it fails
//
// Decide for every call: if the caller needs the outcome, wait for it. The
// test runner fails a test that leaves a rejection unhandled, and shows the
// rejected error itself, here "audit service unavailable".
//
// Done when: `signup` returns the new user id without waiting for the audit
// entry, and a failed audit entry reaches logError instead of being left
// unhandled.
export interface Deps {
	saveUser(email: string): Promise<string>;
	recordAudit(event: string): Promise<void>;
	logError(msg: string, err: unknown): void;
}

/** Signs a user up. The audit entry must not slow signup down or fail it. */
export async function signup(deps: Deps, email: string): Promise<string> {
	const id = await deps.saveUser(email);
	deps.recordAudit(`signup ${id}`).catch((err: unknown) => deps.logError("audit signup", err));
	return id;
}
