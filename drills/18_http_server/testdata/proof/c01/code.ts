interface Stop {
	name: string;
	x: number;
	y: number;
}

function tour(stops: readonly Stop[]): string[] {
	const left = [...stops];
	const order: string[] = [];
	let here = { x: 0, y: 0 };
	while (left.length > 0) {
		left.sort((a, b) => Math.hypot(a.x - here.x, a.y - here.y) - Math.hypot(b.x - here.x, b.y - here.y));
		const next = left.shift()!;
		order.push(next.name);
		here = next;
	}
	return order;
}

export { tour };
