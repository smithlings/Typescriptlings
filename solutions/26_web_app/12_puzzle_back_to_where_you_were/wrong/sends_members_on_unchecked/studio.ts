// Wrong: the POST is safe, but a member who is signed in already is redirected without a check
// Caught by: no link to the login page sends a member away who is signed in already
import { type Context, Hono } from "hono";
import { getSignedCookie, setSignedCookie } from "hono/cookie";
import { html } from "hono/html";

export type Studio = {
	/** Where members find the site, such as "https://studio.example". */
	site: string;
	/** member name to password; a real app stores hashes */
	members: ReadonlyMap<string, string>;
	secret: string;
};

type Html = ReturnType<typeof html>;

function page(title: string, body: Html): Html {
	return html`<!doctype html><title>${title}</title><h1>${title}</h1>${body}`;
}

function loginForm(next: string, name = "", error = ""): Html {
	return page(
		"Sign in",
		html`<p>${error}</p>
<form method="post" action="/login"><input type="hidden" name="next" value="${next}">
<input name="name" value="${name}"><input name="password" type="password"><button>Sign in</button>
</form>`,
	);
}

export function createApp({ site, members, secret }: Studio): Hono {
	const sessions = new Map<string, string>();
	const app = new Hono();
	const safe = (value: unknown): string => {
		const url = typeof value === "string" ? URL.parse(value, site) : null;
		return url?.origin === new URL(site).origin ? url.href : "/";
	};

	async function member(c: Context): Promise<string | undefined> {
		const id = await getSignedCookie(c, secret, "session");
		return typeof id === "string" ? sessions.get(id) : undefined;
	}

	app.get("/login", async (c) => {
		if ((await member(c)) !== undefined) return c.redirect(c.req.query("next") ?? "/", 303);
		return c.html(loginForm(safe(c.req.query("next"))));
	});
	app.post("/login", async (c) => {
		const body = await c.req.parseBody();
		const name = String(body.name ?? "");
		const next = safe(body.next);
		if (members.get(name) === undefined || members.get(name) !== body.password) {
			return c.html(loginForm(next, name, "Wrong name or password."), 422);
		}
		const id = crypto.randomUUID();
		sessions.set(id, name);
		const secure = site.startsWith("https:");
		await setSignedCookie(c, "session", id, secret, { httpOnly: true, secure, sameSite: "Lax", path: "/" });
		return c.redirect(next, 303);
	});

	// Everything below is for members only.
	app.use(async (c, next) => {
		if ((await member(c)) === undefined) return c.redirect(`/login?next=${encodeURIComponent(c.req.url.slice(new URL(c.req.url).origin.length))}`, 303);
		return next();
	});
	app.get("/", async (c) => c.html(page("Your studio", html`<p>Hello ${await member(c)}</p>`)));
	app.get("/courses", (c) => c.html(page("Courses", html`<p>Month: ${c.req.query("month") ?? "all"}</p>`)));
	app.get("/courses/:name", (c) => c.html(page(c.req.param("name"), html`<p>Two places left.</p>`)));
	return app;
}
