export interface Line {
	sku: string;
	pieces: number;
}

export interface Order {
	id: string;
	at: Date;
	lines: Line[];
}

/** The delivery note that lies in the box. */
export function note(order: Order): string {
	const lines = order.lines.map((line) => `${line.pieces} x ${line.sku}`);
	return [`${order.id}, ${order.at.toISOString().slice(0, 10)}`, ...lines].join("\n");
}
