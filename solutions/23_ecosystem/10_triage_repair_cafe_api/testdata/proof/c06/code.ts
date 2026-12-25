import Type from "typebox";
import Schema from "typebox/schema";

const Signup = Type.Object({
	item: Type.String({ minLength: 1 }),
	phone: Type.String({ pattern: "^[0-9]{6,15}$" }),
});
const validator = Schema.Compile(Signup);

function signUp(body: unknown): number {
	return validator.Check(body) ? 201 : 400;
}

export { signUp };
