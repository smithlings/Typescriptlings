// Wrong: keeps the outermost retry, which mails the receipt again
// Caught by: a receipt is mailed once, even when the mail server reports an error
import type { HttpClient } from "./http.ts";

export class PaymentsGateway {
	readonly #http: HttpClient;

	constructor(http: HttpClient) {
		this.#http = http;
	}

	/** Collects a reserved payment. The API answers 200 again for one that is already collected. */
	async capture(paymentId: string): Promise<void> {
		await this.#http.post(`/payments/${paymentId}/capture`, {});
	}

	/** Charges a customer. The API makes a new charge for every request. */
	async charge(customerId: string, cents: number): Promise<void> {
		await this.#http.post("/charges", { customerId, cents });
	}
}
