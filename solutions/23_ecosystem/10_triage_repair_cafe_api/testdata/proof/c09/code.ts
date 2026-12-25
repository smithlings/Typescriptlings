import Type from "typebox";
import Schema from "typebox/schema";

const Visit = Type.Object({ school: Type.String({ minLength: 1 }), day: Type.String({ format: "date" }) });
const validator = Schema.Compile(Visit);

function visit(body: unknown): number {
	return validator.Check(body) ? 201 : 400;
}

export { visit };
