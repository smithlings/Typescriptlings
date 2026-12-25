// Wrong: sets the store with enterWith, which also changes it for the code that called
// Caught by: a line outside a request starts with -
import { AsyncLocalStorage } from "node:async_hooks";

const requestId = new AsyncLocalStorage<string>();

/** Runs the work of one request. What it logs carries the id. */
export function withRequest<T>(id: string, work: () => T): T {
	requestId.enterWith(id);
	return work();
}

export function log(message: string): void {
	console.log(`${requestId.getStore() ?? "-"} ${message}`);
}
