export interface Mailer {
	send(to: string, subject: string): Promise<void>;
}

/**
 * The production mailer. In this exercise it always fails, as it would on a
 * laptop or a CI runner with no mail server.
 */
export class SmtpMailer implements Mailer {
	readonly #host: string;

	constructor(host: string) {
		this.#host = host;
	}

	async send(to: string, subject: string): Promise<void> {
		throw new Error(`cannot reach SMTP server ${this.#host} to send "${subject}" to ${to}`);
	}
}
