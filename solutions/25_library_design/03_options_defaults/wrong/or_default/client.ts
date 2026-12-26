// Wrong: replaces an empty userAgent by the default
// Caught by: settings the caller gives are kept, including 0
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
		userAgent: options.userAgent || DEFAULTS.userAgent,
	});
}
