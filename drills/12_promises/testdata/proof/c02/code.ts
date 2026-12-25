interface Order {
	table: number;
	dish: string;
}

async function sendNext(queue: Order[], send: (order: Order) => Promise<void>): Promise<boolean> {
	if (queue[0] === undefined) return false;
	await send(queue[0]);
	console.log(`table ${queue[0].table}: ${queue[0].dish} is in the kitchen`);
	queue.shift();
	return true;
}

export { sendNext };
