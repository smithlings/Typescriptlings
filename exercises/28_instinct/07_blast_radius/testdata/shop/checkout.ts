import { cartTotal, type Item } from "./cart.ts";
import * as m from "./money.ts";

export function confirm(cents: number): string {
	return `Charge ${m.formatMoney(cents)}?`;
}

export function parseInput(text: string): number {
	return m.parseMoney(text);
}

export function summary(items: Item[]): string {
	return `Total: ${cartTotal(items)}`;
}
