// The card gateway's client. It throws GatewayError for every refusal.
export class GatewayError extends Error {
	override readonly name = "GatewayError";
	readonly status: number;
	readonly code: string;

	constructor(status: number, code: string) {
		super(`gateway answered ${status} ${code}`);
		this.status = status;
		this.code = code;
	}
}

export interface Gateway {
	charge(token: string, cents: number): Promise<{ id: string }>;
}
