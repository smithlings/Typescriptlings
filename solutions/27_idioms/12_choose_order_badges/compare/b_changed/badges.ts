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

interface StatusInfo extends Badge {
	/** Whether the page offers a "buy again" button. */
	readonly reorder: boolean;
}

const STATUSES = {
	pending: { label: "Awaiting payment", color: "amber", reorder: false },
	paid: { label: "Paid", color: "teal", reorder: false },
	shipped: { label: "On its way", color: "blue", reorder: false },
	delivered: { label: "Delivered", color: "green", reorder: true },
	cancelled: { label: "Cancelled", color: "red", reorder: true },
	refunded: { label: "Refunded", color: "gray", reorder: true },
} as const satisfies Record<OrderStatus, StatusInfo>;

export function badge(status: OrderStatus): Badge {
	const { label, color } = STATUSES[status];
	return { label, color };
}

export function canReorder(status: OrderStatus): boolean {
	return STATUSES[status].reorder;
}
