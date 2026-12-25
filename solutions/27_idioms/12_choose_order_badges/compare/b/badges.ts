// The order page shows a coloured badge for each order: a short label and
// one of the palette colours the design team picked. Each status has its
// own colour, so support staff can tell them apart at a glance.
//
//	badge("paid") // { label: "Paid", color: "teal" }
//
// Done when: `badge` gives every `OrderStatus` the label and colour listed in
// the tests.
export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

export interface Badge {
	readonly label: string;
	readonly color: string;
}

const BADGES = {
	pending: { label: "Awaiting payment", color: "amber" },
	paid: { label: "Paid", color: "teal" },
	shipped: { label: "On its way", color: "blue" },
	delivered: { label: "Delivered", color: "green" },
	cancelled: { label: "Cancelled", color: "red" },
} as const satisfies Record<OrderStatus, Badge>;

export function badge(status: OrderStatus): Badge {
	return BADGES[status];
}
