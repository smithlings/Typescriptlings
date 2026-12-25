// I AM NOT DONE

// Services throw domain errors (10_errors). The HTTP layer decides what each
// one means to a client, in one place: app.onError, which receives every
// error a handler throws. Errors you know have a status code of their own,
// and they are expected, so they are not logged. Everything else is a 500:
//
//	app.onError((err, c) => c.text("something went wrong", 500));
//
// Never send an unexpected error's message to the client. It can hold SQL,
// file paths, or a connection string with a password in it. Log it, once,
// and send a generic body.
//
// Done when: `withErrors` answers `NotFoundError` with 404 and `ConflictError`
// with 409, each with its message and neither logged, and any other error with
// a 500 whose body leaks nothing, after logging that error once.
import { Hono } from "hono";

export class NotFoundError extends Error {
	override name = "NotFoundError";
}

export class ConflictError extends Error {
	override name = "ConflictError";
}

export function withErrors(app: Hono, log: (err: unknown) => void): Hono {
	app.onError((err, c) => {
		void log;
		return c.json({ error: err.message }, 500);
	});
	return app;
}
