// Sound: no schema: one function goes through the form and knows whether it is a draft
export type Check = { ok: true; invoice: unknown } | { ok: false; errors: Record<string, string> };
type Fields = Record<string, unknown>;
const isObject = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);
const isEmpty = (value: unknown): boolean => value === undefined || value === null || (typeof value === "string" && value.trim() === "");
const whole = (value: unknown, max = Number.MAX_SAFE_INTEGER): boolean =>
	Number.isSafeInteger(value) && Number(value) >= 0 && Number(value) <= max;

function look(form: unknown, draft: boolean): Check {
	const errors: Record<string, string> = {};
	if (!isObject(form)) return { ok: false, errors: { "": "This is no form" } };
	const need = (key: string, value: unknown, message: string, right = typeof value === "string"): void => {
		if (isEmpty(value) ? !draft : !right) errors[key] = message;
	};
	need("customer", form.customer, "Who is it for?");
	if (typeof form.customer === "string" && form.customer.length > 80) errors.customer = "At most 80 characters";
	if (!Array.isArray(form.lines)) errors.lines = "Add a line";
	else if (form.lines.length === 0 && !draft) errors.lines = "Add a line";
	else
		for (const [i, line] of form.lines.entries()) {
			if (!isObject(line)) {
				errors[`lines.${i}`] = "This is no line";
				continue;
			}
			need(`lines.${i}.text`, line.text, "What did you do?");
			need(`lines.${i}.cents`, line.cents, "Enter an amount", whole(line.cents));
			if (typeof line.cents === "string") errors[`lines.${i}.cents`] = "Enter an amount";
			if (line.discount !== undefined && line.discount !== null && !whole(line.discount, 100))
				errors[`lines.${i}.discount`] = "Enter a number from 0 to 100";
			else if (line.reason !== undefined && typeof line.reason !== "string") errors[`lines.${i}.reason`] = "Why is it cheaper?";
			else if (line.discount && isEmpty(line.reason) && !draft) errors[`lines.${i}.reason`] = "Why is it cheaper?";
		}
	return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, invoice: form };
}
export const checkInvoice = (form: unknown): Check => look(form, false);
export const checkDraft = (form: unknown): Check => look(form, true);
