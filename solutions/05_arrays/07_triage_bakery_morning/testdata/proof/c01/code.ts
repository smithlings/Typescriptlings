interface Order {
	name: string;
	pickUp: string;
}

function ovenList(orders: readonly Order[]): string[] {
	return orders.map((order) => `${order.pickUp} ${order.name}`).toSorted();
}

export { ovenList };
