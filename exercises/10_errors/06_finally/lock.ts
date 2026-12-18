// I AM NOT DONE

// Code that takes a resource (a lock, a connection, a temp file) must give it
// back on every way out, a throw included. Miss the throw and one failure
// leaves the resource taken for good: every later caller trips over a lock
// that nobody is using.
//
//	const conn = pool.connect();
//	await conn.query(sql); // if this throws...
//	conn.close(); // ...this never runs
//
// Chapter 20 shows `using`, a shorter way to give a resource back.
//
// Done when: `withLock` returns what the work returns, holds the `Lock` while
// the work runs, and leaves it free afterwards whether the work returned or
// threw, with the work's error still reaching the caller.
export class Lock {
	held = false;

	acquire(): void {
		if (this.held) throw new Error("lock is already held");
		this.held = true;
	}

	release(): void {
		this.held = false;
	}
}

export function withLock<T>(lock: Lock, work: () => T): T {
	lock.acquire();
	const result = work();
	lock.release();
	return result;
}
