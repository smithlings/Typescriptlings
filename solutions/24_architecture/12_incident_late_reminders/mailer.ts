export interface Mail {
	to: string;
	text: string;
	/** The provider keeps the mail until then. */
	sendAt: Temporal.ZonedDateTime;
}

export interface Provider {
	/** Hands one mail over. Rejects when the provider does not take it. */
	post: (body: { to: string; text: string; send_at: string }) => Promise<void>;
	/** Waits for so many milliseconds. */
	pause: (ms: number) => Promise<void>;
}

/** The contract allows six mails in a minute, one after the other. */
const BETWEEN_MAILS = 10_000;

export class Mailer {
	readonly #provider: Provider;

	constructor(provider: Provider) {
		this.#provider = provider;
	}

	async plan({ to, text, sendAt }: Mail): Promise<void> {
		await this.#provider.post({ to, text, send_at: sendAt.toString({ timeZoneName: "never" }) });
		await this.#provider.pause(BETWEEN_MAILS);
	}
}
