// This exercise grows in stages: the next tests appear once the first ones pass.
//
// The last exercise made an OpenAPI document out of code. This one goes the other way: a small
// generator reads the document and writes TypeScript. Whoever calls the API then gets its types
// without typing them in, and when the API changes, the compiler shows every call that no longer
// fits.
//
//	typeOf({ type: "array", items: { type: "string" } }) // the text "string[]"
//
// Real projects use a finished tool such as openapi-typescript. This one knows only a part of JSON
// Schema: `enum`, and the types string, integer, number, boolean, array and object.
//
// Done when:
//  - Stage 1: `typeOf` gives the code of a type that fits a `JsonSchema`. A field that is not in
//    `required` may be left out. Names and the values of an enum can be any text, such as
//    `minutes-needed` or `19" monitor`. Rules that a type cannot say, such as `maximum`, are left
//    away. A schema with neither an `enum` nor one of the six types throws an Error, so that nobody
//    gets a type that is wrong.
//  - Stage 2: `apiTypes` gives the code of an interface `Api` for a whole `OpenApi` document.
export interface JsonSchema {
	type?: unknown;
	/** The only values that are allowed. Never empty. */
	enum?: unknown[];
	/** For an array: what each item looks like. Always there for an array. */
	items?: JsonSchema;
	/** For an object: its fields. Always there for an object, and never empty. */
	properties?: Record<string, JsonSchema>;
	/** For an object: the fields that have to be there. */
	required?: string[];
}

type Content = { "application/json": { schema: JsonSchema } };

export interface OpenApi {
	/** By path, such as "/signups", and then by method, such as "post". */
	paths: Record<
		string,
		Record<string, { requestBody?: { content: Content }; responses: { "200": { content: Content }; "400"?: { description: string } } }>
	>;
}

export function typeOf(schema: JsonSchema): string {
	if (schema.enum) return schema.enum.map((value) => JSON.stringify(value)).join(" | ");
	switch (schema.type) {
		case "string":
		case "number":
		case "boolean":
			return schema.type;
		case "integer":
			return "number";
		case "array":
			return `(${typeOf(schema.items ?? {})})[]`;
		case "object": {
			const fields = Object.entries(schema.properties ?? {}).map(([name, field]) => {
				const mark = schema.required?.includes(name) ? "" : "?";
				return `${JSON.stringify(name)}${mark}: ${typeOf(field)};`;
			});
			return `{ ${fields.join(" ")} }`;
		}
		default:
			throw new Error(`cannot write a type for ${JSON.stringify(schema)}`);
	}
}

export function apiTypes(document: OpenApi): string {
	const entries = Object.entries(document.paths).flatMap(([path, methods]) =>
		Object.entries(methods).map(([method, { requestBody, responses }]) => {
			const body = requestBody ? typeOf(requestBody.content["application/json"].schema) : "undefined";
			const answer = typeOf(responses["200"].content["application/json"].schema);
			return `\t${JSON.stringify(`${method} ${path}`)}: { body: ${body}; answer: ${answer} };\n`;
		}),
	);
	return `export interface Api {\n${entries.join("")}}\n`;
}
