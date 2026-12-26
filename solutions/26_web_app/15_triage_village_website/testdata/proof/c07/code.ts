import { Hono } from "hono";
import { getCookie } from "hono/cookie";

function phoneRoute(sessions: ReadonlyMap<string, string>, phones: Map<string, string>): Hono {
	const app = new Hono();
	app.post("/phone", async (c) => {
		const member = sessions.get(getCookie(c, "session") ?? "");
		if (member === undefined) return c.text("Please sign in.", 401);
		const phone = String((await c.req.parseBody()).phone ?? "");
		if (!/^\+?[\d ]{6,20}$/.test(phone)) return c.text("This is not a telephone number.", 422);
		phones.set(member, phone);
		return c.redirect("/me", 303);
	});
	return app;
}

export { phoneRoute };
