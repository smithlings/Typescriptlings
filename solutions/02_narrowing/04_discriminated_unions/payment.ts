// A discriminated union is a union of object types that share one literal
// field, the tag. Checking the tag narrows to one member, so each branch sees
// only the fields that exist in that case:
//
//	type Shape = { kind: "circle"; r: number } | { kind: "square"; side: number };
//	if (s.kind === "circle") s.r; // ok, and s.side is an error here
//
// This is how to model "one of these states" instead of one object with
// every field optional, where nothing stops you reading cardLast4 on a bank
// transfer.
//
// TODO:
//  1. Switch on the tag so each case reads only its own fields.
export type Payment = { method: "card"; cardLast4: string } | { method: "bank"; iban: string } | { method: "voucher"; code: string };

export function describe(p: Payment): string {
	switch (p.method) {
		case "card":
			return `card ending ${p.cardLast4}`;
		case "bank":
			return `bank transfer from ${p.iban.slice(0, 4)}…`;
		case "voucher":
			return `voucher ${p.code}`;
	}
}
