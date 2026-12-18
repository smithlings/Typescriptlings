import { fmt } from "./index.ts";

export function reportHeader(month: string): string {
	return `Sales for ${month}`;
}

export function monthlyReport(month: string, totals: number[]): string {
	const sum = totals.reduce((a, b) => a + b, 0);
	return `${reportHeader(month)}: ${fmt(sum)}`;
}
