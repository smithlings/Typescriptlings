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
import { z } from "zod";

const PERCENT = "Enter a number from 0 to 100";

// What is filled in has to be right, in a draft too.
const DraftLine = z.object({
	text: z.string(),
	cents: z.int("Enter an amount").min(0, "Enter an amount").nullable(),
	discount: z.int(PERCENT).min(0, PERCENT).max(100, PERCENT).nullish(),
	reason: z.string().optional(),
});
const Draft = z.object({
	customer: z.string().max(80, "At most 80 characters"),
	lines: z.array(DraftLine),
});
export type Draft = z.infer<typeof Draft>;

// An invoice that is sent has to be complete as well.
const Line = DraftLine.extend({
	text: z.string("What did you do?").regex(/\S/, "What did you do?"),
	cents: z.int("Enter an amount").min(0, "Enter an amount"),
}).refine((line) => !line.discount || line.reason?.trim(), { path: ["reason"], message: "Why is it cheaper?" });
const Invoice = Draft.extend({
	customer: z.string("Who is it for?").regex(/\S/, "Who is it for?").max(80, "At most 80 characters"),
	lines: z.array(Line).min(1, "Add a line"),
});
export type Invoice = z.infer<typeof Invoice>;

export type Check<T> = { ok: true; invoice: T } | { ok: false; errors: Record<string, string> };

function check<T>(schema: z.ZodType<T>, form: unknown): Check<T> {
	const result = schema.safeParse(form);
	if (result.success) return { ok: true, invoice: result.data };
	const errors: Record<string, string> = {};
	for (const { path, message } of result.error.issues) errors[path.join(".")] ??= message;
	return { ok: false, errors };
}

export function checkInvoice(form: unknown): Check<Invoice> {
	return check(Invoice, form);
}

export function checkDraft(form: unknown): Check<Draft> {
	return check(Draft, form);
}
