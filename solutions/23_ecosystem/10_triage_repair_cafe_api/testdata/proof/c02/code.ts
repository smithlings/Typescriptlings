import Schema from "typebox/schema";

const document = {
	openapi: "3.1.0",
	paths: {
		"/signups": {
			post: { body: { type: "object", required: ["item"], properties: { item: { type: "string", maxLength: 40 } } } },
		},
	},
} as const;

const validator = Schema.Compile(document.paths["/signups"].post.body);

function signUp(body: unknown): number {
	return validator.Check(body) ? 201 : 400;
}

export { signUp };
