// Wrong: the 409 does not say what the conflict is
// Caught by: domain errors become their status codes and are not logged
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
		if (err instanceof ConflictError) return c.json({ error: "???" }, 409);
		log(err);
		return c.json({ error: "internal error" }, 500);
	});
	return app;
}
