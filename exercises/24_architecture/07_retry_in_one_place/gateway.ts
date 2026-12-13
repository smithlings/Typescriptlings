// I AM NOT DONE

// Retries multiply. A client that retries 3 times, called by a job that
// retries 3 times, sends 9 requests for one failure, to a service that is
// probably failing because it is overloaded. Timeouts stack the same way.
//
// Retry in one place: the outermost caller that knows the budget (how long
// the user or the job can wait). Clients and repositories make one attempt
// and report the failure.
//
// The smell is retry() or a loop of attempts inside a client, a repository
// or an SDK wrapper.
//
// TODO:
//  1. Make capture a single attempt. The job already retries.
import { retry } from "./retry.ts";

export interface Http {
	post(path: string, body: unknown): Promise<{ status: number }>;
}

export class PaymentsGateway {
	readonly #http: Http;

	constructor(http: Http) {
		this.#http = http;
	}

	/** One attempt. Retrying is the caller's decision, because only the caller knows its time budget. */
	async capture(paymentId: string): Promise<void> {
		await retry(async () => {
			const res = await this.#http.post(`/payments/${paymentId}/capture`, {});
			if (res.status !== 200) throw new Error(`capture ${paymentId}: payments API answered ${res.status}`);
		}, 3);
	}
}
