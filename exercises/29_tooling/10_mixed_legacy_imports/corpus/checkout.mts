import { addCents } from "./legacy-money.ts";
import type { Money } from "./legacy-money.ts";
import { formatMoney } from "./money.ts";

// Moved off legacy-money.ts in March, except for addCents.
export function total(items: Money[]): string {
	return formatMoney(items.reduce((a, b) => addCents(a, b)));
}
