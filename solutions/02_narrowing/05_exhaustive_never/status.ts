// A switch runs the case that equals its value, or default if none does. When
// it has a case for every member of a union, the value left over in default
// has type never. Assigning it to a never variable turns "someone added a
// member and forgot this switch" into a compile error, in every switch at
// once, instead of a surprise at runtime. `throw` ends the function with an
// error:
//
//	default: {
//		const unhandled: never = status;
//		throw new Error(`unhandled status ${String(unhandled)}`);
//	}
//
// The type there has to be never. A value of type `any` is not checked at all:
// it accepts everything, may be used as anything, and a mistake with it only
// shows when the program runs. Where you do not know a type yet, write
// `unknown`. It accepts everything too, but you have to find out what the value
// is, as in 01_typeof, before you can use it.
//
// TODO:
//  1. "refunded" was added to OrderStatus. Read the compile error.
//  2. Handle the new case, and keep the never check.
//
// Done when: `label` returns a label for every `OrderStatus`, "Refunded" for
// the new one, never a label for a status it does not know. A status that is
// added to the union later does not compile until `label` knows it.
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
