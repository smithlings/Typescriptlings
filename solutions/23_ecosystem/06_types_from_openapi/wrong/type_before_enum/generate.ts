// Wrong: looks at the type first, and the values of the enum are lost
// Caught by: an enum allows its values and no others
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
	if (schema.enum && !schema.type) return schema.enum.map((value) => JSON.stringify(value)).join(" | ");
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
