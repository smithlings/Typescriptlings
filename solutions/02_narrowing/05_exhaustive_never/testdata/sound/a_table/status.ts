// Sound: a table with an entry for each status, which does not compile when one is missing
export type OrderStatus = "pending" | "paid" | "shipped" | "refunded";

const labels: Record<OrderStatus, string> = {
	pending: "Awaiting payment",
	paid: "Preparing your order",
	shipped: "On its way",
	refunded: "Refunded",
};

export function label(status: OrderStatus): string {
	return labels[status];
}
