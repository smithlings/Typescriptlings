// I AM NOT DONE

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
	timeoutMs: number;
	retries: number;
}

export interface Sender {
	readonly settings: Readonly<SenderOptions>;
}

export function createSender(url: string, timeoutMs: number, retries: number): Sender {
	if (!Number.isInteger(retries) || retries < 0) {
		throw new RangeError(`retries must be a whole number of 0 or more, got ${retries}`);
	}
	return { settings: Object.freeze({ url, timeoutMs, retries }) };
}
