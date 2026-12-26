// Wrong: a pattern without ^ and $ is happy with digits anywhere in the text
// Caught by: a phone number that nobody can call is refused
import Type from "typebox";
import Schema from "typebox/schema";

export const SignupBody = Type.Object(
	{
		item: Type.String({ minLength: 1 }),
		day: Type.Enum(["wednesday", "saturday"]),
		phone: Type.String({ pattern: "\\+?[0-9]{6,15}" }),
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
