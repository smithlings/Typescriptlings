// The card gateway's client. Every refusal is a GatewayError with the
// gateway's own code: "card_declined", "insufficient_funds", "expired_card",
// "unavailable" or "timeout".
export class GatewayError extends Error {
	override readonly name = "GatewayError";
	readonly code: string;

	constructor(code: string) {
		super(`gateway refused: ${code}`);
		this.code = code;
	}
}

export interface Gateway {
	charge(invoiceId: string, cents: number): Promise<{ id: string }>;
}
