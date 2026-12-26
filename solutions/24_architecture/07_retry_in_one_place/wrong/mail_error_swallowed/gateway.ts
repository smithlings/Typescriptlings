// Wrong: drops the error of a failed mail, so the payment counts as done
// Caught by: a receipt is mailed once, even when the mail server reports an error
import type { HttpClient } from "./http.ts";
import { retry } from "./retry.ts";

export class PaymentsGateway {
	readonly #http: HttpClient;

	constructor(http: HttpClient) {
		this.#http = http;
	}

	/** Collects a reserved payment. The API answers 200 again for one that is already collected. */
	async capture(paymentId: string): Promise<void> {
		await retry(() => this.#http.post(`/payments/${paymentId}/capture`, {}), 3);
	}

	/** Charges a customer. The API makes a new charge for every request. */
	async charge(customerId: string, cents: number): Promise<void> {
		await this.#http.post("/charges", { customerId, cents });
	}
}
