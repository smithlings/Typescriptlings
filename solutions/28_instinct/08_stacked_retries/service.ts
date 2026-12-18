// Two parts can each pass their own tests and still fail together. The
// payment client retries a failed call, which is right for a flaky
// network. The invoice service was written by someone else, also retries,
// and is also right on its own. Joined, every layer multiplies the other:
// one outage turns into a burst of calls and a customer who waits seconds
// for an error. Each file has its own tests; stack.test.ts runs them
// together, under fake timers, so no test waits for real.
//
//	mock.timers.enable({ apis: ["setTimeout"] });
//	mock.timers.tick(200);
//
// Done when: `chargeInvoice` with a real `GatewayClient` calls the gateway
// at most 3 times for one invoice and reports a failure within 400 ms, and
// the tests in client.test.ts and service.test.ts still pass. `withRetry`,
// `Transport` and `Invoice` keep their meaning.
import type { GatewayClient } from "./client.ts";

export interface Invoice {
	id: string;
	cents: number;
	status: "open" | "paid" | "failed";
	chargeId?: string;
	error?: string;
}

/** Charges an open invoice once and records the outcome on it. */
export async function chargeInvoice(client: GatewayClient, invoice: Invoice): Promise<Invoice> {
	try {
		// The client already retries transient failures: retrying here too
		// would multiply the attempts.
		const chargeId = await client.charge(invoice.id, invoice.cents);
		return { ...invoice, status: "paid", chargeId };
	} catch (err) {
		return { ...invoice, status: "failed", error: err instanceof Error ? err.message : String(err) };
	}
}
