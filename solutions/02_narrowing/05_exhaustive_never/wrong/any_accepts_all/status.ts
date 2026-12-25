// Wrong: the check has the type any, which accepts a forgotten status as well
// Caught by: a status that is added to the union does not compile until it has a label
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
			const unhandled: any = status;
			throw new Error(`unhandled status ${String(unhandled)}`);
		}
	}
}
