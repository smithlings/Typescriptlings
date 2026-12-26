// Wrong: closes the session without waiting for it
// Caught by: the session is closed before the lock is released
export interface Lock {
	[Symbol.asyncDispose](): Promise<void>;
}

/** From the old client library. */
export interface Session {
	send(rows: readonly string[]): Promise<void>;
	close(): Promise<void>;
}

export interface Store {
	lock(name: string): Promise<Lock>;
	connect(): Promise<Session>;
}

/** Sends the rows, while no other export runs. */
export async function exportOrders(rows: readonly string[], store: Store): Promise<void> {
	await using _lock = await store.lock("orders");
	const session = await store.connect();
	using _session = { [Symbol.dispose]: () => void session.close().catch(() => {}) };
	await session.send(rows);
}
