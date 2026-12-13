// Services throw domain errors (10_errors). The HTTP layer decides what each
// one means to a client, in one place: app.onError. Map the errors you know
// to their status codes, and answer everything else with a plain 500.
//
//	app.onError((err, c) => {
//		if (err instanceof NotFoundError) return c.json({ error: err.message }, 404);
//		log(err);
//		return c.json({ error: "internal error" }, 500);
//	});
//
// Never send an unexpected error's message to the client. It can hold SQL,
// file paths, or a connection string with a password in it. Log it, once,
// and send a generic body.
//
// TODO:
//  1. Map NotFoundError to 404 and ConflictError to 409.
//  2. Log unknown errors and answer them with a generic 500 body.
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
		log(err);
		return c.json({ error: "internal error" }, 500);
	});
	return app;
}
