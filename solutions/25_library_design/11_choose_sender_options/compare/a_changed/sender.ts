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

export type SenderSettings = Readonly<Required<SenderOptions>>;

export interface Sender {
	readonly settings: SenderSettings;
}

export function createSender(options: SenderOptions): Sender {
	const settings = Object.freeze({
		url: options.url,
		timeoutMs: options.timeoutMs ?? 10_000,
		retries: options.retries ?? 3,
		headers: Object.freeze({ ...options.headers }),
	});
	if (!Number.isInteger(settings.retries) || settings.retries < 0) {
		throw new RangeError(`retries must be a whole number of 0 or more, got ${settings.retries}`);
	}
	return { settings };
}
