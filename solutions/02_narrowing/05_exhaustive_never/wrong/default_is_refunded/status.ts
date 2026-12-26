// Wrong: uses the default for "refunded", so any new status is labelled Refunded too
// Caught by: a status the switch does not know gets no made-up label
export type OrderStatus = "pending" | "paid" | "shipped" | "refunded";

export function label(status: OrderStatus): string {
	switch (status) {
		case "pending":
			return "Awaiting payment";
		case "paid":
			return "Preparing your order";
		case "shipped":
			return "On its way";
		default:
			return "Refunded";
	}
}
