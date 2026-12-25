import { randomBytes } from "node:crypto";
import { Hono } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";

function sessionRoutes(sessions: Map<string, string>, check: (name: string, password: string) => boolean): Hono {
	const app = new Hono();
	app.post("/login", async (c) => {
		const body = await c.req.parseBody();
		const name = String(body.name ?? "");
		if (!check(name, String(body.password ?? ""))) return c.text("Wrong name or password.", 401);
		const id = randomBytes(32).toString("hex");
		sessions.set(id, name);
		setCookie(c, "session", id, { path: "/", httpOnly: true, secure: true, sameSite: "Lax" });
		return c.redirect("/", 303);
	});
	app.post("/logout", (c) => {
		deleteCookie(c, "session", { path: "/" });
		return c.redirect("/", 303);
	});
	return app;
}

export { sessionRoutes };
