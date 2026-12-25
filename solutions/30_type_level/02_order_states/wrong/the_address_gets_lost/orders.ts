// Wrong: the type of a paid order has no address, so nobody can print the label
// Caught by: each state has its own fields
/** Paid and Sent have lost the address in their type, so the parcel label cannot read it. */
export interface Row { id: string; cents: number; state: string; address: string | null; receipt: string | null; tracking: string | null }
export interface Cart { id: string; cents: number; state: "cart" }
export interface Placed { id: string; cents: number; state: "placed"; address: string }
export interface Paid { id: string; cents: number; state: "paid"; receipt: string }
export interface Sent { id: string; cents: number; state: "sent"; receipt: string; tracking: string }
export type Order = Cart | Placed | Paid | Sent;
export const place = (order: Cart, address: string): Placed => ({ ...order, state: "placed", address });
export class Till {
	readonly #charge: (id: string, cents: number) => string;
	readonly #paid = new Set<string>();
	constructor(charge: (id: string, cents: number) => string) {
		this.#charge = charge;
	}
	pay(order: Placed): Paid {
		if (this.#paid.has(order.id)) throw new Error(`${order.id} is paid`);
		const receipt = this.#charge(order.id, order.cents);
		this.#paid.add(order.id);
		return { ...order, state: "paid", receipt };
	}
}
export const send = (order: Paid, tracking: string): Sent => ({ ...order, state: "sent", tracking });
export function readOrder(row: Row): Order {
	const { id, cents, state } = row;
	const need = (field: "address" | "receipt" | "tracking"): string => {
		const value = row[field];
		if (value === null) throw new Error(`order ${id} is ${state} and has no ${field}`);
		return value;
	};
	switch (state) {
		case "cart":
			return { id, cents, state };
		case "placed":
			return { id, cents, state, address: need("address") };
		case "paid":
			return { id, cents, state, ...{ address: need("address") }, receipt: need("receipt") };
		case "sent":
			return { id, cents, state, ...{ address: need("address") }, receipt: need("receipt"), tracking: need("tracking") };
		default:
			throw new Error(`order ${id} has the unknown state ${state}`);
	}
}
