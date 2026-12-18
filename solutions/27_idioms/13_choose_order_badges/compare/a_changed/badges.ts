// The order page shows a coloured badge for each order: a short label and
// one of the palette colours the design team picked. Each status has its
// own colour, so support staff can tell them apart at a glance.
//
//	badge("paid") // { label: "Paid", color: "teal" }
//
// Done when: `badge` gives every `OrderStatus` the label and colour listed in
// the tests.
export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled" | "refunded";

export interface Badge {
	readonly label: string;
	readonly color: string;
}

function labelOf(status: OrderStatus): string {
	switch (status) {
		case "pending":
			return "Awaiting payment";
		case "paid":
			return "Paid";
		case "shipped":
			return "On its way";
		case "delivered":
			return "Delivered";
		case "cancelled":
			return "Cancelled";
		case "refunded":
			return "Refunded";
	}
}

function colorOf(status: OrderStatus): string {
	switch (status) {
		case "pending":
			return "amber";
		case "paid":
			return "teal";
		case "shipped":
			return "blue";
		case "delivered":
			return "green";
		case "cancelled":
			return "red";
		case "refunded":
			return "gray";
	}
}

export function badge(status: OrderStatus): Badge {
	return { label: labelOf(status), color: colorOf(status) };
}

/** Whether the page offers a "buy again" button. */
export function canReorder(status: OrderStatus): boolean {
	switch (status) {
		case "pending":
		case "paid":
		case "shipped":
			return false;
		case "delivered":
		case "cancelled":
		case "refunded":
			return true;
	}
}
