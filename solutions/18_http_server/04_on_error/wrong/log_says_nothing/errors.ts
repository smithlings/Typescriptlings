// Wrong: logs a fixed text instead of the error
// Caught by: an unexpected error is a 500 that leaks nothing, logged once
import type { Hono } from "hono";

export class NotFoundError extends Error {
	override name = "NotFoundError";
}

export class ConflictError extends Error {
	override name = "ConflictError";
}

export function withErrors(app: Hono, log: (err: unknown) => void): Hono {
	app.onError((err, c) => {
		if (err instanceof NotFoundError) return c.json({ error: err.message }, 404);
		if (err instanceof ConflictError) return c.json({ error: err.message }, 409);
		log("something failed");
		return c.json({ error: "internal error" }, 500);
	});
	return app;
}
