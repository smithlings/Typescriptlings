// Wrong: reaches lib/ with a relative path, which breaks when total.ts moves
// Caught by: total.ts still loads after it moves to another folder
import { formatMoney } from "../../lib/money.ts";

export function totalLine(cents: readonly number[]): string {
	return `billed ${formatMoney(cents.reduce((sum, c) => sum + c, 0))}`;
}
