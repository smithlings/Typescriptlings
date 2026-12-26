// Wrong: gives both types the same brand
// Caught by: ids.test.ts TS2578
export type UserId = string & { readonly __brand: "UserId" };
export type OrderId = string & { readonly __brand: "UserId" };

export const userId = (s: string): UserId => s as UserId;

/** Checks that the text looks like an order id. */
export function orderId(s: string): OrderId {
	if (!s.startsWith("ord_")) throw new TypeError(`not an order id: ${s}`);
	return s as OrderId;
}

/** The order ids in the text a user pastes into the "cancel many" box. */
export function orderIdsIn(text: string): OrderId[] {
	return text.split(",").map((id) => orderId(id.trim()));
}

export function cancelOrder(id: OrderId): string {
	return `DELETE /orders/${id}`;
}

export function ordersOf(id: UserId): string {
	return `GET /users/${id}/orders`;
}
