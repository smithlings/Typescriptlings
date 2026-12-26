// Wrong: teaches this program the format, and the app that gets the printed schema knows nothing of it
// Caught by: whoever has only the printed schema refuses the same signups
import Type from "typebox";
import Format from "typebox/format";
import Schema from "typebox/schema";

Format.Set("phone", (text) => /^\+?[0-9]{6,15}$/.test(text));

export const SignupBody = Type.Object(
	{
		item: Type.String({ minLength: 1 }),
		day: Type.Enum(["wednesday", "saturday"]),
		phone: Type.String({ format: "phone" }),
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
