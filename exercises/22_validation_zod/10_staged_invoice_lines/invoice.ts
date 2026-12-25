// I AM NOT DONE

// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// A carpenter writes invoices on a web page. The page sends the whole form as JSON
// and shows each message next to its field. An empty text arrives as "", an empty
// number as null. For now the page has room for one line of work:
//
//	{"customer":"Okafor","lines":[{"text":"Oak table","cents":45000}]}
//
// Done when: `checkInvoice` passes the tests of every stage, and:
//  - a good form gives `{ ok: true, invoice }` with what was sent.
//  - any other gives `{ ok: false, errors }`, with one message for each wrong field.
//    The key is the way to the field: `customer`, `lines.0.text`, `lines.0.cents`.
//  - the messages are "Who is it for?" and "What did you do?" for a text that is empty
//    or only spaces, "Enter an amount" for `cents`, and "At most 80 characters".
//    That limit is for the customer. `cents` is a whole number from 0 up: some
//    repairs are free.
//  - it never throws, whatever the page sends.
export type Check = { ok: true; invoice: Invoice } | { ok: false; errors: Record<string, string> };

export interface Invoice {
	customer: string;
	lines: { text: string; cents: number }[];
}

export function checkInvoice(form: unknown): Check {
	throw new Error(`checkInvoice is not written yet (${typeof form})`);
}
