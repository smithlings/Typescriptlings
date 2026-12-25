// Wrong: makes a schema with a rule partial, and zod throws while the file loads
// Caught by: invoice.stage3.test.ts
import { z } from "zod";

const PERCENT = "Enter a number from 0 to 100";

const Line = z
	.object({
		text: z.string("What did you do?").regex(/\S/, "What did you do?"),
		cents: z.int("Enter an amount").min(0, "Enter an amount"),
		discount: z.int(PERCENT).min(0, PERCENT).max(100, PERCENT).nullish(),
		reason: z.string().optional(),
	})
	.refine((line) => !line.discount || line.reason?.trim(), { path: ["reason"], message: "Why is it cheaper?" });

const Invoice = z.object({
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

const DraftLine = Line.partial();

export function checkDraft(form: unknown): Check<{ customer?: string | undefined; lines?: z.infer<typeof DraftLine>[] | undefined }> {
	return check(Invoice.extend({ lines: z.array(DraftLine) }).partial(), form);
}
