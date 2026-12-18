// I AM NOT DONE

// Middleware wraps route handlers. It can stop a request before the handler
// runs (a body limit answers 413 for an upload that is too large), or add to
// every response (security headers such as X-Content-Type-Options). Neither
// is on by default, in Hono or in most frameworks, and a server with no body
// limit reads a 2 GB upload into memory because a client asked.
//
//	app.use(logger());           // every path
//	app.use("/admin/*", auth()); // one prefix
//
// Done when: `notesApp` answers 413 for a body over `MAX_BODY_BYTES`, and
// every response carries the security headers.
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
