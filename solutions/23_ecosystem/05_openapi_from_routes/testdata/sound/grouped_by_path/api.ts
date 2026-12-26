// Sound: groups the routes by path first, and prints the document once when the server starts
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
	const paths = Map.groupBy(routes, (route) => route.path)
		.entries()
		.map(([path, same]) => [path, Object.fromEntries(same.map((route) => [route.method, operation(route)]))] as const);
	return { openapi: "3.1.0", info: { title: "Repair cafe", version: "1.0.0" }, paths: Object.fromEntries(paths) };
}

export function cafeApi(routes: readonly Route[]): Hono {
	const document = describe(routes);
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
	return app.get("/openapi.json", (c) => c.json(document));
}
