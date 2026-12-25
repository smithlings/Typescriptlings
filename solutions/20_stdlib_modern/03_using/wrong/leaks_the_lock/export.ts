// Wrong: right order, but nothing releases the lock when connecting fails
// Caught by: the lock is released when the connection cannot be opened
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
	const lock = await store.lock("orders");
	const session = await store.connect();
	try {
		await session.send(rows);
	} finally {
		await session.close();
		await lock[Symbol.asyncDispose]();
	}
}
