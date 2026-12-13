// UserId and OrderId are both strings, so TypeScript lets you pass one where
// the other belongs. A brand adds a field that exists only in the type, which
// makes the two incompatible:
//
//	type UserId = string & { readonly __brand: "UserId" };
//	const asUserId = (s: string) => s as UserId; // the one place that casts
//
// Brand the ids and units that a mix-up would cost you: ids, cents vs
// dollars, raw vs escaped HTML.
//
// TODO:
//  1. Brand OrderId as well, so passing a UserId to cancelOrder fails to
//     compile.
export type UserId = string & { readonly __brand: "UserId" };
export type OrderId = string & { readonly __brand: "OrderId" };

export const userId = (s: string): UserId => s as UserId;
export const orderId = (s: string): OrderId => s as OrderId;

export function cancelOrder(id: OrderId): string {
	return `DELETE /orders/${id}`;
}
