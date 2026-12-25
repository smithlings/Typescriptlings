// Wrong: releases everything in order, but the error from close replaces the real one
// Caught by: when sending and closing both fail, both errors arrive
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
	try {
		const session = await store.connect();
		try {
			await session.send(rows);
		} finally {
			await session.close();
		}
	} finally {
		await lock[Symbol.asyncDispose]();
	}
}
