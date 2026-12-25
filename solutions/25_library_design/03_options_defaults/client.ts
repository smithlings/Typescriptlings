// A function with five positional settings is unreadable at the call site
// (`createClient(url, 5000, 0, true)`) and cannot gain a sixth without
// breaking someone. An options object names every setting, lets callers
// give only the ones they care about, and can grow. The library owns the
// defaults, in one place, and turns the caller's partial options into
// complete settings once, at construction.
//
//	createClient({ baseUrl: "https://api.example.com", retries: 0 });
//
// Callers often forward their own optional config, so a key can be present
// with the value undefined. Their 0 and "" are real choices.
//
// Done when: `resolveOptions` gives every setting the caller left out, or
// set to undefined, its default from `DEFAULTS`, and keeps every value the
// caller gave, 0 and "" included.
export interface ClientOptions {
	baseUrl: string;
	/** Per-request timeout in milliseconds. */
	timeoutMs?: number;
	/** Extra attempts after a failed request. 0 turns retries off. */
	retries?: number;
	userAgent?: string;
}

export type ResolvedOptions = Readonly<Required<ClientOptions>>;

export const DEFAULTS = Object.freeze({
	timeoutMs: 5000,
	retries: 2,
	userAgent: "acme-billing/1.0",
});

export function resolveOptions(options: ClientOptions): ResolvedOptions {
	return Object.freeze({
		baseUrl: options.baseUrl,
		timeoutMs: options.timeoutMs ?? DEFAULTS.timeoutMs,
		retries: options.retries ?? DEFAULTS.retries,
		userAgent: options.userAgent ?? DEFAULTS.userAgent,
	});
}
