// A payment provider identifies orders with 19-digit numbers and wants them
// as JSON numbers, not strings. A JavaScript number holds integers exactly
// only up to 2^53, so Number(id) quietly rounds the last digits, and
// JSON.parse rounds them on the way in before your code sees the value.
//
// ES2026 gives JSON access to the source text. JSON.rawJSON(text) is a value
// that JSON.stringify writes out as exactly that text (JSON.isRawJSON tells
// you whether a value is one), and a JSON.parse reviver gets a third
// argument whose `source` is the text a primitive was parsed from:
//
//	JSON.stringify({ price: JSON.rawJSON("19.90") }); // {"price":19.90}
//	JSON.parse(text, (key, value, context) => context.source);
//
// Done when: `toPayload` writes an `Order` id as an exact JSON number and
// `parseOrder` reads it back as the same bigint.
export interface Order {
	id: bigint;
	totalCents: number;
}

export function toPayload(order: Order): string {
	return JSON.stringify({ ...order, id: JSON.rawJSON(order.id.toString()) });
}

export function parseOrder(text: string): Order {
	return JSON.parse(text, (key, value, context) => (key === "id" && context.source !== undefined ? BigInt(context.source) : value));
}
