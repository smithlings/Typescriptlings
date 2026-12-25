import { Hono } from "hono";
import { setCookie } from "hono/cookie";

function letterRoute(): Hono {
	const app = new Hono();
	app.post("/letters", async (c) => {
		const body = await c.req.parseBody();
		const size = body.size === "large" ? "large" : "normal";
		setCookie(c, "letters", size, { path: "/", sameSite: "Lax", secure: true, maxAge: 31_536_000 });
		return c.redirect("/", 303);
	});
	return app;
}

export { letterRoute };
