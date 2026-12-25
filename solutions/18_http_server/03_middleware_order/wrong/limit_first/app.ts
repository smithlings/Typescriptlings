// Wrong: the body limit answers before the headers are added, so a 413 has none
// Caught by: a body over the limit is refused with 413
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";

export const MAX_BODY_BYTES = 1024;

export function notesApp(): Hono {
	const app = new Hono();
	app.use(bodyLimit({ maxSize: MAX_BODY_BYTES, onError: (c) => c.json({ error: "body too large" }, 413) }));
	app.use(secureHeaders());

	app.post("/notes", async (c) => {
		const text = await c.req.text();
		return c.json({ length: text.length }, 201);
	});

	return app;
}
