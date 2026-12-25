let current = "-";

/** Runs the work of one request. What it logs carries the id. */
export function withRequest<T>(id: string, work: () => T): T {
	current = id;
	return work();
}

export function log(message: string): void {
	console.log(`${current} ${message}`);
}
