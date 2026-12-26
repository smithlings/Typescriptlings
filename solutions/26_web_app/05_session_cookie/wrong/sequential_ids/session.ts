// Wrong: the secret is ignored and the ids count up, so anyone can write the next one
// Caught by: one session cookie does not help to guess another
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";

/** users maps each user name to its password; a real app stores hashes. */
export function createApp(users: ReadonlyMap<string, string>, secret: string): Hono {
	void secret;
	const sessions = new Map<string, string>();
	const app = new Hono();

	app.post("/login", async (c) => {
		const body = await c.req.parseBody();
		const name = String(body.name ?? "");
		if (users.get(name) === undefined || users.get(name) !== body.password) {
			return c.text("wrong name or password", 401);
		}
		const id = String(sessions.size + 1).padStart(4, "0");
		sessions.set(id, name);
		setCookie(c, "session", id, { httpOnly: true, secure: true, sameSite: "Lax", path: "/" });
		return c.redirect("/me", 303);
	});

	app.get("/me", async (c) => {
		const id = getCookie(c, "session");
		const name = typeof id === "string" ? sessions.get(id) : undefined;
		if (name === undefined) return c.text("sign in first", 401);
		return c.text(`signed in as ${name}`);
	});

	app.post("/logout", async (c) => {
		const id = getCookie(c, "session");
		if (typeof id === "string") sessions.delete(id);
		deleteCookie(c, "session", { path: "/" });
		return c.redirect("/login", 303);
	});

	return app;
}
