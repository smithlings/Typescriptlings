// Wrong: keeps the retry in the shared client, which repeats charges
// Caught by: a charge is requested once, even when the API answers 503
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
