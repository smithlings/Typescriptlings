// I AM NOT DONE

// Code that takes a resource (a lock, a connection, a temp file) must give it
// back even when the work in between throws. finally runs on every exit:
// return, throw, or falling off the end.
//
//	lock.acquire();
//	try { return work(); } finally { lock.release(); }
//
// Chapter 20 shows `using`, which does the same with less nesting.
//
// TODO:
//  1. Release the lock whether or not work throws.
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
