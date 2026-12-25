// I AM NOT DONE

// Retries multiply. A client that retries 3 times, called by a gateway that
// retries 3 times, called by a job that retries 3 times, sends 27 requests
// for one failure, to a service that is probably failing because it is
// overloaded. Timeouts stack the same way. So one layer retries, and the
// others report the failure and let it pass.
//
// Which one? A timeout or a 503 does not say whether the work was done.
// Repeating is safe only for work that is the same done twice, and the layer
// that retries has to know that about everything it repeats.
//
// The smell is retry() or a loop of attempts in a shared client, or around a
// block that does several things.
//
// Done when: only repeatable work is retried, in one layer:
//  - With the payments API down, `captureAll` sends 3 requests per payment
//    through the `HttpClient`. A third request that succeeds finishes it.
//  - `charge` of the `PaymentsGateway` sends one request, whatever the answer.
//  - Each receipt is mailed at most once. A payment that was collected and
//    whose mail failed goes to `failed`, so that somebody looks at it.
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
