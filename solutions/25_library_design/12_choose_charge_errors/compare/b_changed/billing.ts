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

/** Why a charge failed, in this library's terms rather than the gateway's. */
export type ChargeFailure = "declined" | "unavailable" | "unknown";

const FAILURES: Readonly<Record<string, ChargeFailure>> = {
	card_declined: "declined",
	insufficient_funds: "declined",
	expired_card: "declined",
	unavailable: "unavailable",
	timeout: "unavailable",
};

export class ChargeError extends Error {
	override readonly name = "ChargeError";
	readonly invoiceId: string;
	readonly failure: ChargeFailure;

	constructor(invoiceId: string, failure: ChargeFailure, options: ErrorOptions & { cause: unknown }) {
		const reason = options.cause instanceof Error ? options.cause.message : String(options.cause);
		super(`charging invoice ${invoiceId} failed (${failure}): ${reason}`, options);
		this.invoiceId = invoiceId;
		this.failure = failure;
	}
}

export async function chargeInvoice(gateway: Gateway, invoice: Invoice): Promise<string> {
	try {
		const charge = await gateway.charge(invoice.id, invoice.cents);
		return charge.id;
	} catch (err) {
		const failure = err instanceof GatewayError ? (FAILURES[err.code] ?? "unknown") : "unknown";
		throw new ChargeError(invoice.id, failure, { cause: err });
	}
}

/** True when trying the same charge again later may succeed. */
export function isRetryable(err: unknown): boolean {
	return err instanceof ChargeError && err.failure === "unavailable";
}
