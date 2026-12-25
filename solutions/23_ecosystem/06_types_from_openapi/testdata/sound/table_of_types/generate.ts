// Sound: a table for the simple types and Array<...> instead of brackets, and every type on lines of its own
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

const simple = new Map<unknown, string>([
	["string", "string"],
	["integer", "number"],
	["number", "number"],
	["boolean", "boolean"],
]);

export function typeOf(schema: JsonSchema): string {
	const { type, items, properties, required = [] } = schema;
	if (schema.enum) return schema.enum.map((value) => JSON.stringify(value)).join("\n\t| ");
	if (type === "array" && items) return `Array<${typeOf(items)}>`;
	if (type === "object" && properties) {
		const needed = new Set(required);
		return `{\n${Object.entries(properties)
			.map(([name, field]) => `\t${JSON.stringify(name)}${needed.has(name) ? "" : "?"}: ${typeOf(field)},\n`)
			.join("")}}`;
	}
	const known = simple.get(type);
	if (!known) throw new Error(`no type for ${JSON.stringify(schema)}`);
	return known;
}

export function apiTypes({ paths }: OpenApi): string {
	let code = "export interface Api {\n";
	for (const [path, methods] of Object.entries(paths)) {
		for (const [method, route] of Object.entries(methods)) {
			const body = route.requestBody?.content["application/json"].schema;
			const answer = route.responses["200"].content["application/json"].schema;
			code += `\t"${method} ${path}": { body: ${body ? typeOf(body) : "undefined"}; answer: ${typeOf(answer)} };\n`;
		}
	}
	return `${code}}\n`;
}
