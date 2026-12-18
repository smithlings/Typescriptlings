// Shipping for the checkout: a base price per zone, free domestic shipping
// from 50.00, and a flat fee on top for express, exactly as the shipping
// policy words it. Once your tests pass, the runner shows two ways to write
// this module, and asks which one you would rather change next.
//
//	shippingCents({ subtotalCents: 1999, zone: "eu", express: false }); // 1200
//
// Done when: `shippingCents` follows the policy for every `Order`,
// including an order of exactly 50.00.
export type Zone = "domestic" | "eu" | "world";

export interface Order {
	subtotalCents: number;
	zone: Zone;
	express: boolean;
}

const BASE: Record<Zone, number> = { domestic: 500, eu: 1200, world: 2500 };
const FREE_FROM = 5000;
const EXPRESS_FEE = 1000;

/** One step of the price: takes the price so far and returns the new one. */
interface Rule {
	name: string;
	apply(cents: number, order: Order): number;
}

const isFree = (order: Order) => order.zone === "domestic" && order.subtotalCents >= FREE_FROM;

const RULES: readonly Rule[] = [
	{ name: "zone base", apply: (_cents, order) => BASE[order.zone] },
	{ name: "free domestic shipping", apply: (cents, order) => (isFree(order) ? 0 : cents) },
	{
		name: "express fee",
		// Halved when shipping is free, so this rule now repeats the free
		// rule's condition instead of reading the price it was handed.
		apply: (cents, order) => (order.express ? cents + (isFree(order) ? EXPRESS_FEE / 2 : EXPRESS_FEE) : cents),
	},
];

export function shippingCents(order: Order): number {
	return RULES.reduce((cents, rule) => rule.apply(cents, order), 0);
}
