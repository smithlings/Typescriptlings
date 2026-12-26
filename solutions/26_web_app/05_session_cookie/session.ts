// A cookie is user input. The browser sends back whatever is stored in it,
// and anyone can store anything there with the browser's developer tools, or
// send any cookie with curl, a program that makes requests from a terminal. A
// cookie that says who the user is ("user=ada") lets anyone be anyone.
//
// A session cookie holds only a long random ID. The server keeps the map
// from ID to user, so it can also end a session on logout. Signing the
// cookie with a server secret means an edited value is spotted before any
// lookup. Four attributes keep the browser from leaking it: HttpOnly (no
// JavaScript can read it), Secure (HTTPS only), SameSite=Lax (not sent on
// cross-site POSTs) and Path=/.
//
//	setCookie(c, "theme", "dark", { path: "/", sameSite: "Lax" });
//
// Done when: the app from `createApp` signs a user in with a cookie that
// does not contain who they are, ignores forged or edited cookies, forgets
// the session on logout, and sets all four attributes.
import { Hono } from "hono";
import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";

/** users maps each user name to its password; a real app stores hashes. */
export function createApp(users: ReadonlyMap<string, string>, secret: string): Hono {
	const sessions = new Map<string, string>();
	const app = new Hono();

	app.post("/login", async (c) => {
		const body = await c.req.parseBody();
		const name = String(body.name ?? "");
		if (users.get(name) === undefined || users.get(name) !== body.password) {
			return c.text("wrong name or password", 401);
		}
		const id = crypto.randomUUID();
		sessions.set(id, name);
		await setSignedCookie(c, "session", id, secret, { httpOnly: true, secure: true, sameSite: "Lax", path: "/" });
		return c.redirect("/me", 303);
	});

	app.get("/me", async (c) => {
		const id = await getSignedCookie(c, secret, "session");
		const name = typeof id === "string" ? sessions.get(id) : undefined;
		if (name === undefined) return c.text("sign in first", 401);
		return c.text(`signed in as ${name}`);
	});

	app.post("/logout", async (c) => {
		const id = await getSignedCookie(c, secret, "session");
		if (typeof id === "string") sessions.delete(id);
		deleteCookie(c, "session", { path: "/" });
		return c.redirect("/login", 303);
	});

	return app;
}
