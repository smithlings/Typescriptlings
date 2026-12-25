// Sound: one schema for what is filled in, and an ordinary function that lists the gaps. The rules for sending are plain code, but the type of a sent invoice still allows null
import { z } from "zod";

const PERCENT = "Enter a number from 0 to 100";
const Draft = z.object({
	customer: z.string().max(80, "At most 80 characters"),
	lines: z.array(
		z.object({
			text: z.string(),
			cents: z.int("Enter an amount").min(0, "Enter an amount").nullable(),
			discount: z.int(PERCENT).min(0, PERCENT).max(100, PERCENT).nullish(),
			reason: z.string().optional(),
		}),
	),
});
export type Draft = z.infer<typeof Draft>;

export type Check = { ok: true; invoice: Draft } | { ok: false; errors: Record<string, string> };

export function checkDraft(form: unknown): Check {
	const result = Draft.safeParse(form);
	if (result.success) return { ok: true, invoice: result.data };
	return { ok: false, errors: Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message])) };
}

/** The fields of something that came from outside, or none if it is no object. */
const fieldsOf = (value: unknown): Record<string, unknown> => (typeof value === "object" && value !== null ? { ...value } : {});
const isEmpty = (value: unknown): boolean => typeof value !== "string" || value.trim() === "";

function gaps(form: unknown): Record<string, string> {
	const found: Record<string, string> = {};
	const { customer, lines } = fieldsOf(form);
	if (isEmpty(customer)) found.customer = "Who is it for?";
	if (!Array.isArray(lines) || lines.length === 0) found.lines = "Add a line";
	else {
		for (const [i, line] of lines.entries()) {
			const { text, cents, discount, reason } = fieldsOf(line);
			if (isEmpty(text)) found[`lines.${i}.text`] = "What did you do?";
			if (cents === null) found[`lines.${i}.cents`] = "Enter an amount";
			if (discount && isEmpty(reason)) found[`lines.${i}.reason`] = "Why is it cheaper?";
		}
	}
	return found;
}

export function checkInvoice(form: unknown): Check {
	const checked = checkDraft(form);
	const errors = { ...(checked.ok ? {} : checked.errors), ...gaps(form) };
	return checked.ok && Object.keys(errors).length === 0 ? checked : { ok: false, errors };
}
