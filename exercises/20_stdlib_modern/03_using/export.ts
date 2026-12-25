// I AM NOT DONE

// A lock, a connection or a file handle must be released however the code
// ends. With `using`, that happens at the closing brace of the block, in
// reverse order, for everything that was opened by then. The value says how
// with [Symbol.dispose](), or [Symbol.asyncDispose]() for async work:
//
//	await using handle = await open(path); // closed at the closing brace
//
// Cleaning up can fail too. If the block had already thrown, neither error is
// lost: you get a SuppressedError, whose `error` is the newest one and whose
// `suppressed` is the one it would have hidden.
//
// A `Lock` can dispose of itself. `Session` comes from an older library that
// only has close(). Leave both interfaces as they are.
//
// Done when: `exportOrders` releases everything it opened, however it ends:
//  - It gets the `Lock` from the `Store`, connects, sends, closes the `Session`
//    and then releases the lock.
//  - An error from connecting, sending or closing reaches the caller. When
//    sending and closing fail, both errors do, in a `SuppressedError`.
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
		await lock[Symbol.asyncDispose]();
		await session.close();
	}
}
