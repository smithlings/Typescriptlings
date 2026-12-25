// Wrong: stores 0 for an amount that nobody has entered, and in the evening the table is free
// Caught by: stage 3: a draft may be incomplete, and comes back as it was sent
import { z } from "zod";

const PERCENT = "Enter a number from 0 to 100";

// What is filled in has to be right, in a draft too.
const DraftLine = z.object({
	text: z.string(),
	cents: z.int("Enter an amount").min(0, "Enter an amount").nullable().transform((cents) => cents ?? 0),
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
