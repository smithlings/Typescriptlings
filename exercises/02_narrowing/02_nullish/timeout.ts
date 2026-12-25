// I AM NOT DONE

// Options are often optional: the caller leaves out what they do not care
// about, and the function fills in a default. A default must fill in only
// what was left out. A caller who passes 0 or "" made a choice, and
// overriding it is a bug the caller cannot see.
//
//	interface RetryOptions { retries?: number | undefined } // ?: may be left out
//
// `Required<RetryOptions>` is the same type with no field left out.
//
// TODO:
//  1. Find which values the defaults replace today.
//  2. Make them replace only an option that is missing.
//
// Done when: `withDefaults` fills in missing options, and keeps a timeout of 0
// and a user agent of "" as given.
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
