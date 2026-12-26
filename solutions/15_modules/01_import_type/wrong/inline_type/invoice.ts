// Wrong: marks the name as a type, but the import still loads feed.ts
// Caught by: a program that prints invoices opens no connection
import { type Currency, toMinorUnits } from "./currency.ts";
import { type Rate } from "./feed.ts";

export function invoiceLine(description: string, amount: number, currency: Currency, rate?: Rate): string {
	const line = `${description}: ${toMinorUnits(amount, currency)} ${currency}`;
	return rate === undefined ? line : `${line} (about ${(amount * rate.value).toFixed(2)} ${rate.to})`;
}
