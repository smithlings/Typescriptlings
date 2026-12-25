// Wrong: keeps one variable for all requests and sets it back when a request is done
// Caught by: two requests at the same time keep their ids apart
let current = "-";

/** Runs the work of one request. What it logs carries the id. */
export async function withRequest<T>(id: string, work: () => Promise<T>): Promise<T> {
	const before = current;
	current = id;
	try {
		return await work();
	} finally {
		current = before;
	}
}

export function log(message: string): void {
	console.log(`${current} ${message}`);
}
