// Calling an async function without await starts it and walks away. If it
// then rejects, nobody is listening: Node reports an unhandled rejection and,
// by default, exits the process. A failing analytics call can take down the
// whole server.
//
// Decide for every call. If the caller needs the outcome, await it. If the
// work is truly background (an audit entry, a metric), say so in the code
// and give the rejection somewhere to go:
//
//	audit.record(event).catch((err) => log.error("audit", err));
//
// The test runner fails a test that leaves a rejection unhandled, and shows
// the rejected error itself, here "audit service unavailable".
//
// TODO:
//  1. Keep the audit call in the background, but log its failure instead of
//     leaving the rejection unhandled.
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
