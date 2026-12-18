export async function receiptEmail(customer: string, cents: number): Promise<string> {
	const money = await import("./money.ts");
	return `Hi ${customer}, you paid ${money.formatMoney(cents)}.`;
}

export function unsubscribeFooter(): string {
	return "Reply STOP to unsubscribe.";
}
