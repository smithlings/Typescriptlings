// The old receipt printer. It used to call formatMoney from money.ts, but
// now keeps its own copy.

function formatMoney(cents: number): string {
	return `USD ${(cents / 100).toFixed(2)}`;
}

export function legacyReceipt(cents: number): string {
	return `RECEIPT ${formatMoney(cents)}`;
}
