import { formatMoney } from "@/lib/money.ts";

export function totalLine(cents: readonly number[]): string {
	return `billed ${formatMoney(cents.reduce((sum, c) => sum + c, 0))}`;
}
