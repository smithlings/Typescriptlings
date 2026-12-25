// Wrong: the order counts as paid although taking the money failed
// Caught by: an order can be paid later if the charge failed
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

export type Cart = Base & { state: "cart" };
export type Placed = Base & { state: "placed"; address: string };
export type Paid = Base & { state: "paid"; address: string; receipt: string };
export type Sent = Base & { state: "sent"; address: string; receipt: string; tracking: string };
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
		this.#paid.add(order.id);
		const receipt = this.#charge(order.id, order.cents);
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
