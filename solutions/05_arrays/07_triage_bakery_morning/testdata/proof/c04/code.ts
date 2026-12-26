interface Order {
	bread: string;
	weekday: number;
}

function weekPlan(orders: readonly Order[]): Order[][] {
	const days = new Array<Order[]>(7).fill([]);
	for (const order of orders) {
		days[order.weekday]?.push(order);
	}
	return days;
}

export { weekPlan };
