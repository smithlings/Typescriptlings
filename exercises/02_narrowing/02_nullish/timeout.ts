// I AM NOT DONE

// || falls back on every falsy value: undefined, null, but also 0, "" and
// false. ?? falls back only on undefined and null. When 0 or "" is a real
// answer, || throws it away.
//
//	const retries = options.retries ?? 3; // 0 stays 0
//
// The same goes for ??=, which assigns only when the left side is nullish.
//
// TODO:
//  1. Make a timeout of 0 (meaning "no timeout") survive the defaults.
export interface ClientOptions {
	/** Milliseconds before a request is abandoned. 0 waits forever. */
	timeoutMs?: number | undefined;
	/** Sent as the User-Agent header. An empty string sends none. */
	userAgent?: string | undefined;
}

export function withDefaults(options: ClientOptions): Required<ClientOptions> {
	return {
		timeoutMs: options.timeoutMs || 5_000,
		userAgent: options.userAgent || "typescriptlings/1.0",
	};
}
