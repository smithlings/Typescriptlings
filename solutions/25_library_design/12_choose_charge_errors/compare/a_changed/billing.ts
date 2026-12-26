// The billing library charges invoices through a card gateway. When the
// charge fails, the caller (a checkout page, a nightly job for unpaid invoices) has to
// know, and the on-call engineer has to know why. Returning null tells
// neither: the checkout shows "paid", and the gateway's reason is gone. A
// failure is part of the function's contract, so reject, say what failed in
// terms of this library, and keep the lower-level error as `cause`.
//
//	throw new Error(`could not load invoice ${id}`, { cause: err });
//
// How much structure the error has is your call; any shape that passes the
// tests is fine.
//
// Done when: `chargeInvoice` resolves with the charge id, and when the
// `Gateway` refuses, rejects with an error whose message names the invoice
// and the gateway's code, with the `GatewayError` as its cause.
import { type Gateway, GatewayError } from "./gateway.ts";

export interface Invoice {
	readonly id: string;
	readonly cents: number;
}

const RETRYABLE_CODES: ReadonlySet<string> = new Set(["unavailable", "timeout"]);

export class ChargeError extends Error {
	override readonly name = "ChargeError";
	readonly invoiceId: string;
	readonly retryable: boolean;

	constructor(message: string, invoiceId: string, retryable: boolean, options: ErrorOptions) {
		super(message, options);
		this.invoiceId = invoiceId;
		this.retryable = retryable;
	}
}

export async function chargeInvoice(gateway: Gateway, invoice: Invoice): Promise<string> {
	try {
		const charge = await gateway.charge(invoice.id, invoice.cents);
		return charge.id;
	} catch (err) {
		const reason = err instanceof Error ? err.message : String(err);
		const retryable = err instanceof GatewayError && RETRYABLE_CODES.has(err.code);
		throw new ChargeError(`charging invoice ${invoice.id} failed: ${reason}`, invoice.id, retryable, { cause: err });
	}
}

/** True when trying the same charge again later may succeed. */
export function isRetryable(err: unknown): boolean {
	return err instanceof ChargeError && err.retryable;
}
