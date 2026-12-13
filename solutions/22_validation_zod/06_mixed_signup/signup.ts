// A signup form handler. It returns a result the form can render: either the
// new account, or error messages keyed by field.
//
// TODO:
//  1. Use safeParse; a bad form is normal use, not an exception (02, 10).
//  2. Put the "Passwords must match" error on confirmPassword (04).
//  3. Return the failure as a value in the Result union (10_errors/05).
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
