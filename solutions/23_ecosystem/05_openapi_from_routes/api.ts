// OpenAPI is a format for a JSON document that describes an HTTP API: every path, every method, and
// what goes in and out. From version 3.1 on, bodies and answers in it are ordinary JSON Schema.
// Programs read it to draw documentation pages, to write clients and to try requests.
//
// The repair cafe serves such a document at /openapi.json. Somebody typed it in, once. Another cafe
// wrote its program by it, and gets a 400 for a repair of 45 minutes, which the document allows.
// The rules that the server really uses are in routes.ts, as TypeBox schemas, and a schema is JSON
// already.
//
// Done when: for any list of `Route`s, the one from `cafeRoutes` or another one made with
// `defineRoute`, `cafeApi` serves a document at /openapi.json that describes exactly these routes:
//  - It has the form of the one below: the same `openapi` and `info`, and under `paths` each path
//    once, with an entry for each of its methods.
//  - An entry has the summary, the schema of the body under `requestBody`, and the schema of the
//    answer under `responses`, all in the places where they stand below.
//  - A route without a body has no `requestBody` and no response "400".
// The routes themselves already work, and routes.ts stays as it is.
import { Hono } from "hono";
import Schema from "typebox/schema";
import type { Route } from "./routes.ts";

const json = (schema: Route["answer"]) => ({ "application/json": { schema } });

function operation(route: Route) {
	const ok = { "200": { description: "Done", content: json(route.answer) } };
	if (!route.body) return { summary: route.summary, responses: ok };
	return {
		summary: route.summary,
		requestBody: { required: true, content: json(route.body) },
		responses: { ...ok, "400": { description: "The body breaks a rule" } },
	};
}

function describe(routes: readonly Route[]) {
	const paths: Record<string, Record<string, ReturnType<typeof operation>>> = {};
	for (const route of routes) {
		paths[route.path] = { ...paths[route.path], [route.method]: operation(route) };
	}
	return { openapi: "3.1.0", info: { title: "Repair cafe", version: "1.0.0" }, paths };
}

export function cafeApi(routes: readonly Route[]): Hono {
	const app = new Hono();
	for (const route of routes) {
		const validator = route.body && Schema.Compile(route.body);
		app.on(route.method.toUpperCase(), route.path, async (c) => {
			if (!validator) return c.json(route.handle(undefined));
			const body: unknown = await c.req.json().catch(() => undefined);
			if (validator.Check(body)) return c.json(route.handle(body));
			const [, errors] = validator.Errors(body);
			return c.json({ errors: errors.map((error) => `${error.instancePath || "the body"} ${error.message}`) }, 400);
		});
	}
	return app.get("/openapi.json", (c) => c.json(describe(routes)));
}
