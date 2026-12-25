// Wrong: tests for a field instead of the tag
// Caught by: a payment that also carries another kind's fields is described by what it is
export type Payment = { method: "card"; cardLast4: string } | { method: "bank"; iban: string } | { method: "voucher"; code: string };

export function describe(p: Payment): string {
	if ("code" in p) return `voucher ${p.code}`;
	if ("cardLast4" in p) return `card ending ${p.cardLast4}`;
	return `bank transfer from ${p.iban.slice(0, 4)}…`;
}
