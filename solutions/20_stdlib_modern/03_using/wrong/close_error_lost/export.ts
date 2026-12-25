// Wrong: reports an error from closing only when sending failed too
// Caught by: an error from closing arrives when everything was sent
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
	try {
		await session.send(rows);
	} catch (sendError) {
		await session.close().catch((closeError: unknown) => {
			throw new SuppressedError(closeError, sendError);
		});
		throw sendError;
	}
	await session.close().catch(() => undefined);
}
