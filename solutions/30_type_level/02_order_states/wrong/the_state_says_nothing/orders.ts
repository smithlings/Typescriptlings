// Wrong: the types differ only in their fields, so a sent order still counts as a paid one
// Caught by: each step takes only an order in the state before
/** A row of the table "orders". Columns that have no value yet are null. */
export interface Row {
	id: string;
	cents: number;
	state: string;
	address: string | null;
	receipt: string | null;
	tracking: string | null;
}

interface Base {
	id: string;
	cents: number;
}

type State = "cart" | "placed" | "paid" | "sent";
export type Cart = Base & { state: State };
export type Placed = Base & { state: State; address: string };
export type Paid = Base & { state: State; address: string; receipt: string };
export type Sent = Base & { state: State; address: string; receipt: string; tracking: string };
export type Order = Cart | Placed | Paid | Sent;

export function place(order: Cart, address: string): Placed {
	return { ...order, state: "placed", address };
}

export class Till {
	readonly #charge: (id: string, cents: number) => string;
	readonly #paid = new Set<string>();

	/** `charge` takes the money and returns the number of the receipt. */
	constructor(charge: (id: string, cents: number) => string) {
		this.#charge = charge;
	}

	pay(order: Placed): Paid {
		if (this.#paid.has(order.id)) throw new Error(`order ${order.id} is already paid`);
		const receipt = this.#charge(order.id, order.cents);
		this.#paid.add(order.id);
		return { ...order, state: "paid", receipt };
	}
}

export function send(order: Paid, tracking: string): Sent {
	return { ...order, state: "sent", tracking };
}

export function readOrder(row: Row): Order {
	const { id, cents, state, address, receipt, tracking } = row;
	if (state === "cart") return { id, cents, state };
	if (address !== null) {
		if (state === "placed") return { id, cents, state, address };
		if (receipt !== null) {
			if (state === "paid") return { id, cents, state, address, receipt };
			if (state === "sent" && tracking !== null) return { id, cents, state, address, receipt, tracking };
		}
	}
	throw new Error(`order ${id}: the row does not fit the state "${state}"`);
}
