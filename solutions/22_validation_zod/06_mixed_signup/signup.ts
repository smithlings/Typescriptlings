// A signup form handler. It returns a result the form can render: either
// the new account, or error messages keyed by field, so each message shows
// next to its input. A bad form is normal use, not an exception (chapter 10).
//
// The schema's field rules are right. How the handler reports failure, and
// where one error lands, are not.
//
// Done when: `signup` returns { ok: true, value } with the lowercased email
// for a valid form, and { ok: false, error } with messages keyed by field
// otherwise, the password mismatch under confirmPassword, without throwing.
import { z } from "zod";

const Signup = z
	.object({
		email: z.email().toLowerCase(),
		password: z.string().min(8, "Use 8 or more characters"),
		confirmPassword: z.string(),
	})
	.refine((s) => s.password === s.confirmPassword, {
		message: "Passwords must match",
		path: ["confirmPassword"],
	});

export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
export type FieldErrors = Record<string, string[] | undefined>;

export function signup(form: unknown): Result<{ email: string }, FieldErrors> {
	const result = Signup.safeParse(form);
	if (!result.success) return { ok: false, error: z.flattenError(result.error).fieldErrors };
	return { ok: true, value: { email: result.data.email } };
}
