// Webhook senders deliver events to a customer's URL. Every caller gives a
// URL; few want to change the timeout or the retry count. Positional
// parameters force every caller to repeat the defaults and break all of them
// when a setting is added. One argument that names its settings, with
// defaults owned by the library, lets callers give only what they mean.
//
//	createSender({ url: "https://hooks.example.com/in", retries: 0 });
//
// There is more than one sound way to hold the settings; any that passes the
// tests is fine.
//
// Done when: `createSender` takes a `SenderOptions` where only `url` is
// required, fills in a 10 second timeout and 3 retries, keeps the values the
// caller gave, and refuses a negative retry count with a RangeError.
export interface SenderOptions {
	url: string;
	timeoutMs?: number;
	retries?: number;
	headers?: Readonly<Record<string, string>>;
}

/** Validated settings. Built only from SenderOptions, and never changed after. */
export class SenderConfig {
	static readonly DEFAULT_TIMEOUT_MS = 10_000;
	static readonly DEFAULT_RETRIES = 3;

	readonly #url: string;
	readonly #timeoutMs: number;
	readonly #retries: number;
	readonly #headers: Readonly<Record<string, string>>;

	constructor(options: SenderOptions) {
		this.#url = options.url;
		this.#timeoutMs = options.timeoutMs ?? SenderConfig.DEFAULT_TIMEOUT_MS;
		this.#retries = options.retries ?? SenderConfig.DEFAULT_RETRIES;
		this.#headers = Object.freeze({ ...options.headers });
		if (!Number.isInteger(this.#retries) || this.#retries < 0) {
			throw new RangeError(`retries must be a whole number of 0 or more, got ${this.#retries}`);
		}
	}

	get url(): string {
		return this.#url;
	}

	get timeoutMs(): number {
		return this.#timeoutMs;
	}

	get retries(): number {
		return this.#retries;
	}

	get headers(): Readonly<Record<string, string>> {
		return this.#headers;
	}

	/** Private fields are invisible to JSON.stringify; list them here. */
	toJSON(): { url: string; timeoutMs: number; retries: number; headers: Readonly<Record<string, string>> } {
		return { url: this.#url, timeoutMs: this.#timeoutMs, retries: this.#retries, headers: this.#headers };
	}
}

export interface Sender {
	readonly settings: SenderConfig;
}

export function createSender(options: SenderOptions): Sender {
	return { settings: new SenderConfig(options) };
}
