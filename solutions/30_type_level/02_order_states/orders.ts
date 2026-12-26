// An order in a tea shop goes from cart to placed, to paid, to sent. Three
// parcels went out last year that nobody had paid for, because every step takes
// any `Order` and hopes for the best. You write the types and finish the steps.
//
// Done when:
//  - `Cart`, `Placed`, `Paid` and `Sent` are four types, each with its own `state`. A
//    placed order has an address, a paid one also a receipt, and a sent one also a
//    tracking code. No type has a field that its state does not have yet.
//  - `place`, `pay` and `send` take only an order in the state before. Everything else
//    does not compile, also an `Order` whose state nobody has looked at.
//  - after a check like `order.state === "paid"`, an `Order` can be sent.
//  - `readOrder` returns the order that a `Row` describes. It throws an Error with the id
//    if the state is unknown or if something is missing that the state needs.
//  - a `Till` charges for each order once. A second pay() throws, and does not call
//    `charge`. If `charge` itself throws, the order may be paid later.
//  - your code has no `any`, no `as` and no `!`.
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
