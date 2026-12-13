// I AM NOT DONE

// Middleware runs in the order it is registered, and a route handler that
// returns a response ends the chain. Middleware registered after a route
// never runs for it. So safety middleware goes first, before any route:
//
//	app.use(secureHeaders());                  // X-Content-Type-Options and friends
//	app.use(bodyLimit({ maxSize: 64 * 1024 })); // 413 for anything larger
//	app.post("/notes", ...);
//
// Neither is on by default, in Hono or in most frameworks. A server with no
// body limit reads a 2 GB upload into memory because a client asked.
//
// TODO:
//  1. Register secureHeaders and the body limit before the routes.
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";

export const MAX_BODY_BYTES = 1024;

export function notesApp(): Hono {
	const app = new Hono();

	app.post("/notes", async (c) => {
		const text = await c.req.text();
		return c.json({ length: text.length }, 201);
	});

	app.use(secureHeaders());
	app.use(bodyLimit({ maxSize: MAX_BODY_BYTES, onError: (c) => c.json({ error: "body too large" }, 413) }));
	return app;
}
