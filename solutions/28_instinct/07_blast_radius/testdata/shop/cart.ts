import { formatMoney } from "./money.ts";

export interface Item {
	name: string;
	cents: number;
}

export function cartLines(items: Item[]): string[] {
	return items.map((item) => item.cents).map(formatMoney);
}

export function cartTotal(items: Item[]): string {
	const total = items.reduce((sum, item) => sum + item.cents, 0);
	return formatMoney(total);
}

export function cartCount(items: Item[]): number {
	return items.length;
}
