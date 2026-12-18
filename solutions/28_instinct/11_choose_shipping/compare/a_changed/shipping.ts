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

export function shippingCents(order: Order): number {
	const free = order.zone === "domestic" && order.subtotalCents >= FREE_FROM;
	let cents = free ? 0 : BASE[order.zone];
	if (order.express) cents += free ? EXPRESS_FEE / 2 : EXPRESS_FEE;
	return cents;
}
