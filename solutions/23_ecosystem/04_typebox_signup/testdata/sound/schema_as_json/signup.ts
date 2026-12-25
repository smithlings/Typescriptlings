// Sound: the schema is written as plain JSON Schema, which TypeBox checks and types as well
import type Type from "typebox";
import Schema from "typebox/schema";

export const SignupBody = {
	type: "object",
	required: ["item", "day", "phone"],
	properties: {
		item: { type: "string", minLength: 1 },
		day: { enum: ["wednesday", "saturday"] },
		phone: { type: "string", pattern: "^(\\+[0-9]{6,15}|[0-9]{6,15})$" },
		note: { type: "string" },
	},
	additionalProperties: false,
} as const;

export type Signup = Type.Static<typeof SignupBody>;

const validator = Schema.Compile(SignupBody);

export function readSignup(value: unknown): { signup: Signup } | { errors: string[] } {
	if (validator.Check(value)) return { signup: value };
	const [, errors] = validator.Errors(value);
	return { errors: errors.map((error) => `${error.instancePath || "the signup"} ${error.message}`) };
}
