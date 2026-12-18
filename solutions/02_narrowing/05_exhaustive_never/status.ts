// When a switch covers every member of a union, the value left over in default
// has type never. Assigning it to a never variable turns "someone added a
// member and forgot this switch" into a compile error, in every switch at
// once, instead of a surprise at runtime:
//
//	default: {
//		const unhandled: never = status;
//		throw new Error(`unhandled status ${String(unhandled)}`);
//	}
//
// TODO:
//  1. "refunded" was added to OrderStatus. Read the compile error.
//  2. Handle the new case, and keep the never check.
//
// Done when: `label` returns a label for every order status, "refunded"
// included, and the file compiles.
export type OrderStatus = "pending" | "paid" | "shipped" | "refunded";

export function label(status: OrderStatus): string {
	switch (status) {
		case "pending":
			return "Awaiting payment";
		case "paid":
			return "Preparing your order";
		case "shipped":
			return "On its way";
		case "refunded":
			return "Refunded";
		default: {
			const unhandled: never = status;
			throw new Error(`unhandled status ${String(unhandled)}`);
		}
	}
}
