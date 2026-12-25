// Wrong: the type is written a second time, and its day is any text
// Caught by: the type allows the days that the schema allows
import Type from "typebox";
import Schema from "typebox/schema";

export const SignupBody = Type.Object(
	{
		item: Type.String({ minLength: 1 }),
		day: Type.Enum(["wednesday", "saturday"]),
		phone: Type.String({ pattern: "^\\+?[0-9]{6,15}$" }),
		note: Type.Optional(Type.String()),
	},
	{ additionalProperties: false },
);

export interface Signup {
	item: string;
	day: string;
	phone: string;
	note?: string;
}

const validator = Schema.Compile(SignupBody);

export function readSignup(value: unknown): { signup: Signup } | { errors: string[] } {
	if (validator.Check(value)) return { signup: value };
	const [, errors] = validator.Errors(value);
	return { errors: errors.map((error) => `${error.instancePath || "the signup"} ${error.message}`) };
}
