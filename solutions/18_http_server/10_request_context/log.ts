import { AsyncLocalStorage } from "node:async_hooks";

const requestId = new AsyncLocalStorage<string>();

/** Runs the work of one request. What it logs carries the id. */
export function withRequest<T>(id: string, work: () => T): T {
	return requestId.run(id, work);
}

export function log(message: string): void {
	console.log(`${requestId.getStore() ?? "-"} ${message}`);
}
