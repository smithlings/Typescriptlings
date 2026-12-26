// UserId and OrderId are both strings, so TypeScript lets you pass one where
// the other belongs. A brand adds a field that exists only in the type, which
// makes two string types incompatible:
//
//	type Email = string & { readonly __brand: "Email" };
//	const asEmail = (s: string) => s as Email; // the one place that casts
//
// If that one place also checks the text, every Email in the program has been
// checked. That holds only while nothing else casts.
//
// Brand the ids and units that a mix-up would cost you: ids, cents vs
// dollars, raw vs escaped HTML.
//
// Done when: a string or the wrong kind of id does not compile, and:
//  - `cancelOrder` takes the ids that `orderId` and `orderIdsIn` return.
//  - `ordersOf` takes the ids that `userId` returns.
//  - `orderIdsIn` takes ids with commas between them, as in "ord_1, ord_2", with
//    or without spaces. It throws a TypeError when one is not an order's.
export type UserId = string & { readonly __brand: "UserId" };
export type OrderId = string & { readonly __brand: "OrderId" };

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
