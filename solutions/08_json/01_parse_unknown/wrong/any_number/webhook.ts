// Wrong: accepts an amount of 12.5 cents
// Caught by: events of the wrong shape are refused
export interface Event {
	id: string;
	amountCents: number;
}

export function parseEvent(body: string): Event | undefined {
	const data: unknown = JSON.parse(body);
	if (
		typeof data === "object" &&
		data !== null &&
		"id" in data &&
		typeof data.id === "string" &&
		"amountCents" in data &&
		typeof data.amountCents === "number"
	) {
		return { id: data.id, amountCents: data.amountCents };
	}
	return undefined;
}
