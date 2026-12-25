import { type Context, Hono } from "hono";

function deleteRoute(notices: Map<string, string>, isClerk: (c: Context) => boolean): Hono {
	const app = new Hono();
	app.get("/notices/:id/delete", (c) => {
		if (!isClerk(c)) return c.text("Only for the clerk.", 403);
		notices.delete(c.req.param("id"));
		return c.redirect("/notices", 303);
	});
	return app;
}

export { deleteRoute };
