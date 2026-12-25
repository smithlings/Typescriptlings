interface Bread {
	id: number;
	name: string;
	grams: number;
}

interface Order {
	breadId: number;
	count: number;
}

function gramsOfDough(order: Order, breads: readonly Bread[]): number {
	return breads.find((bread) => bread.id === order.breadId)!.grams * order.count;
}

export { gramsOfDough };
