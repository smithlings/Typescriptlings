import { test } from "node:test";
import { assertCallers, type Caller } from "../../../runner/types.ts";
import { apiTypes, type OpenApi } from "./generate.ts";

// Stage 2: the types of a whole API. `apiTypes(document)` gives the code of one exported interface
// with an entry for each path and method. A small part of it looks like this:
//
//	export interface Api {
//		"post /helpers": { body: { "name": string; }; answer: number };
//		"get /helpers": { body: undefined; answer: string[] };
//	}
//
// `answer` is the schema of the response "200", and `body` is undefined for a route without a
// requestBody. A single function `call` is then enough for every route of the API.
//
// The last test is the reason for all this: the cafe changes its API, and nobody tells you.

const json = (schema: object) => ({ content: { "application/json": { schema } } });
const list = { "200": json({ type: "array", items: { type: "object", required: ["item"], properties: { item: { type: "string" } } } }) };

/** The document of the repair cafe, with the given fields for the time that a repair needs. */
const cafe = (required: string[], time: Record<string, object>): OpenApi => ({
	paths: {
		"/signups": {
			post: {
				requestBody: json({ type: "object", required: ["item", ...required], properties: { item: { type: "string" }, ...time } }),
				responses: {
					"400": { description: "The body breaks a rule" },
					"200": json({ type: "object", required: ["place"], properties: { place: { type: "integer" } } }),
				},
			},
			get: { responses: list },
		},
		"/bell": {
			post: { responses: { "200": json({ type: "object", required: ["coming"], properties: { coming: { type: "boolean" } } }) } },
		},
		"/helpers": { get: { responses: { "200": json({ type: "array", items: { type: "string" } }) } } },
	},
});

/** The code of a caller: the generated interface, one function for all routes, and the call. */
const program = (document: OpenApi, code: string): string => `${apiTypes(document)}
declare function call<Name extends keyof Api>(route: Name, body: Api[Name]["body"]): Promise<Api[Name]["answer"]>;
${code}`;

const today = cafe([], { minutes: { type: "integer" } });
const accepts = (code: string, document = today): Caller => ({ accepts: program(document, code) });
const refuses = (code: string, at: string, says: string[] = [], document = today): Caller => ({
	refuses: program(document, code),
	at,
	says,
});

test("stage 2: every route has its body and its answer", () =>
	assertCallers(import.meta.dirname, [
		accepts('export const place: number = (await call("post /signups", { item: "lamp", minutes: 20 })).place;'),
		accepts('export const items: string[] = (await call("get /signups", undefined)).map(({ item }) => item);'),
		accepts('export const names: string[] = await call("get /helpers", undefined);'),
		accepts('export const coming: boolean = (await call("post /bell", undefined)).coming;'),
		refuses('await call("post /signups", { minutes: 20 });', "minutes: 20", ["item"]),
		refuses('await call("get /signups", { item: "lamp" });', 'item: "lamp"'),
		refuses('await call("get /signup", undefined);', '"get /signup"'),
	]));

test("stage 2: when the API changes, the compiler shows the call that no longer fits", () => {
	const nextMonth = cafe(["hours"], { hours: { type: "number" } });
	const old = 'await call("post /signups", { item: "lamp", minutes: 20 });';
	return assertCallers(import.meta.dirname, [
		accepts(old),
		refuses(old, "minutes: 20", ["minutes"], nextMonth),
		accepts('await call("post /signups", { item: "lamp", hours: 0.5 });', nextMonth),
	]);
});
