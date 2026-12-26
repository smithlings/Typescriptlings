// Wrong: stops feed.ts from connecting, which breaks the programs that need it
// Caught by: feed.ts still connects for the programs that load it
import { type Currency, toMinorUnits } from "./currency.ts";
import { type Rate } from "./feed.ts";

export function invoiceLine(description: string, amount: number, currency: Currency, rate?: Rate): string {
	const line = `${description}: ${toMinorUnits(amount, currency)} ${currency}`;
	return rate === undefined ? line : `${line} (about ${(amount * rate.value).toFixed(2)} ${rate.to})`;
}
