// Wrong: describes the routes of the cafe, and not the ones that this server has
// Caught by: one more day in the schema changes the server and the document together
import { Hono } from "hono";
import Schema from "typebox/schema";
import { cafeRoutes, type Route } from "./routes.ts";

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
	return app.get("/openapi.json", (c) => c.json(describe(routes.length > 0 ? cafeRoutes() : [])));
}
