// I AM NOT DONE

// What a library throws is part of its API, as much as what it returns. If
// callers can only tell a declined card from an outage by matching the
// message text, then rewording the message is a breaking change, and the
// detail they need (which decline code?) is lost in a string. Export a class
// per failure callers handle differently, give it the fields they need, and
// keep the lower-level error as `cause` for the logs.
//
//	export class NotFoundError extends Error {
//		override readonly name = "NotFoundError";
//	}
//	throw new NotFoundError(`no user ${id}`, { cause: err });
//
// Failures callers cannot do anything about can pass through unchanged.
//
// Done when: `chargeCard` rejects a card the `Gateway` declined with a
// `CardDeclinedError` that carries the `declineCode` and the `GatewayError`
// as its cause, and lets every other failure through as it was.
import { type Gateway, GatewayError } from "./gateway.ts";

/** Charges a card and returns the charge id. */
export async function chargeCard(gateway: Gateway, token: string, cents: number): Promise<string> {
	try {
		const charge = await gateway.charge(token, cents);
		return charge.id;
	} catch (err) {
		if (err instanceof GatewayError && err.status === 402) {
			throw new Error(`card declined: ${err.code}`);
		}
		throw err;
	}
}
