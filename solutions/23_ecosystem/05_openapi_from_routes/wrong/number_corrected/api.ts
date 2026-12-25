// Wrong: corrects the number by hand, and the next change is forgotten again
// Caught by: every route is in the document, with its summary and its schemas
import { Hono } from "hono";
import Schema from "typebox/schema";
import type { Route } from "./routes.ts";

const document = {
	openapi: "3.1.0",
	info: { title: "Repair cafe", version: "1.0.0" },
	paths: {
		"/signups": {
			post: {
				summary: "Sign up a broken thing",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								required: ["item", "day", "minutes"],
								properties: {
									item: { type: "string", minLength: 1 },
									day: { enum: ["wednesday", "saturday"] },
									minutes: { type: "integer", minimum: 5, maximum: 30 },
								},
							},
						},
					},
				},
				responses: {
					"200": {
						description: "Done",
						content: { "application/json": { schema: { type: "object", required: ["place"], properties: { place: { type: "integer" } } } } },
					},
					"400": { description: "The body breaks a rule" },
				},
			},
		},
	},
};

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
	return app.get("/openapi.json", (c) => c.json(document));
}
