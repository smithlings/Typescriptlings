// UserId and OrderId are both strings, so TypeScript lets you pass one where
// the other belongs. A brand adds a field that exists only in the type, which
// makes two string types incompatible:
//
//	type Email = string & { readonly __brand: "Email" };
//	const asEmail = (s: string) => s as Email; // the one place that casts
//
// Brand the ids and units that a mix-up would cost you: ids, cents vs
// dollars, raw vs escaped HTML.
//
// Done when: `cancelOrder` takes an id from `orderId`, and passing it one from
// `userId` does not compile.
export type UserId = string & { readonly __brand: "UserId" };
export type OrderId = string & { readonly __brand: "OrderId" };

export const userId = (s: string): UserId => s as UserId;
export const orderId = (s: string): OrderId => s as OrderId;

export function cancelOrder(id: OrderId): string {
	return `DELETE /orders/${id}`;
}
