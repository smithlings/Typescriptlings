// Wrong: a function is not part of the JSON, so the printed schema has no rule for the phone
// Caught by: whoever has only the printed schema refuses the same signups
import Type from "typebox";
import Schema from "typebox/schema";

export const SignupBody = Type.Object(
	{
		item: Type.String({ minLength: 1 }),
		day: Type.Enum(["wednesday", "saturday"]),
		phone: Type.Refine(
			Type.String(),
			(text) => /^\+?[0-9]{6,15}$/.test(text),
			() => "must be a phone number",
		),
		note: Type.Optional(Type.String()),
	},
	{ additionalProperties: false },
);

export type Signup = Type.Static<typeof SignupBody>;

const validator = Schema.Compile(SignupBody);

export function readSignup(value: unknown): { signup: Signup } | { errors: string[] } {
	if (validator.Check(value)) return { signup: value };
	const [, errors] = validator.Errors(value);
	return { errors: errors.map((error) => `${error.instancePath || "the signup"} ${error.message}`) };
}
