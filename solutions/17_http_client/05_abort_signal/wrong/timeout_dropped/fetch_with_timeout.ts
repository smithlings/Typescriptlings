// Wrong: passes on the caller's signal and drops the timeout
// Caught by: a request nobody answers is given up after timeoutMs
export interface RequestOptions {
	/** Stops the request when the caller gives up. */
	signal: AbortSignal;
	/** Milliseconds before the request is abandoned. */
	timeoutMs: number;
}

export async function getText(url: string, { signal }: RequestOptions): Promise<string> {
	const res = await fetch(url, { signal: signal });
	if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
	return res.text();
}
