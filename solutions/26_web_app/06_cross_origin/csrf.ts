// Cross-site request forgery (CSRF): a page on another site holds a form
// that posts to yours, and the browser sends your user's cookies with it.
// Browsers say where a request came from in Sec-Fetch-Site:
//
//	same-origin  the same scheme (such as https), host and port as the target
//	same-site    another host under the same registered name, here example.com
//	             (blog.example.com posting to app.example.com)
//	cross-site   anywhere else
//	none         the user typed the URL or used a bookmark
//
// Older browsers send only Origin, which can be compared with the Host.
// Requests with neither header come from curl or a server, not a browser
// carrying cookies. GET and HEAD must never change state, so they pass.
//
// Done when: the app from `createApp`, behind `crossOriginGuard`, refuses a
// POST that any page other than its own origin started, and lets through
// its own forms, bookmarks, GETs and non-browser clients.
import { Hono, type MiddlewareHandler } from "hono";

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

export function crossOriginGuard(): MiddlewareHandler {
	return async (c, next) => {
		if (safeMethods.has(c.req.method)) return next();
		const site = c.req.header("sec-fetch-site");
		if (site !== undefined) {
			if (site === "same-origin" || site === "none") return next();
			return c.text("cross-origin request refused", 403);
		}
		const origin = c.req.header("origin");
		if (origin === undefined) return next();
		if (URL.parse(origin)?.host === new URL(c.req.url).host) return next();
		return c.text("cross-origin request refused", 403);
	};
}

export function createApp(): Hono {
	let balance = 100;
	const app = new Hono();
	app.use(crossOriginGuard());
	app.get("/balance", (c) => c.text(String(balance)));
	app.post("/transfer", async (c) => {
		balance -= Number((await c.req.parseBody()).amount ?? 0);
		return c.redirect("/balance", 303);
	});
	return app;
}
