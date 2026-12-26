// A TypeBox schema is a JSON Schema: plain data that says what a JSON value has to look like. So
// JSON.stringify can print it, and a program in any other language can check the same rules. In
// TypeScript, one definition gives you the check and the type:
//
//	const Tool = Type.Object({ name: Type.String({ minLength: 1 }), size: Type.Optional(Type.Integer()) });
//	type Tool = Type.Static<typeof Tool>;                // { name: string; size?: number }
//	Schema.Compile(Tool).Check({ name: "saw", size: 3 }) // true
//
// A text can also have a `pattern`, a regular expression written as a string. How a schema treats
// keys that are not in it stands in the TypeBox column of the table in chapter 22: look there
// once you have written your predictions.
//
// A repair cafe takes signups for broken things: which thing, on which day, and a phone number.
// Last Saturday the helpers could not call half of the people. The cafe also has an app in another
// language, which gets the printed schema and checks each signup before it sends it.
//
// Done when:
//  - `readSignup` refuses a phone number that is not 6 to 15 digits, with or without a `+` in
//    front, and any key that is not in the schema.
//  - The printed `SignupBody` says all of that: whoever has only this text refuses the same
//    signups.
//  - The type `Signup` allows the days that the schema allows, and no others.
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

export type Signup = Type.Static<typeof SignupBody>;

const validator = Schema.Compile(SignupBody);

export function readSignup(value: unknown): { signup: Signup } | { errors: string[] } {
	if (validator.Check(value)) return { signup: value };
	const [, errors] = validator.Errors(value);
	return { errors: errors.map((error) => `${error.instancePath || "the signup"} ${error.message}`) };
}
