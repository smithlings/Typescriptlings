// Sound: keeps the page in a signed cookie, so nobody can put an address into a link. Two tabs share the cookie, and the last one wins
import { type Context, Hono } from "hono";
import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";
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

function loginForm(name = "", error = ""): Html {
	return page(
		"Sign in",
		html`<p>${error}</p>
<form method="post" action="/login">
<input name="name" value="${name}"><input name="password" type="password"><button>Sign in</button>
</form>`,
	);
}

/** The path of a page of this site, or "/" for everything else. */
function own(address: string, site: string): string {
	const url = URL.parse(address, site);
	const { protocol, host } = new URL(site);
	if (url === null || url.protocol !== protocol || url.host !== host || url.pathname.startsWith("//")) return "/";
	return url.pathname + url.search;
}

export function createApp({ site, members, secret }: Studio): Hono {
	const sessions = new Map<string, string>();
	const app = new Hono();

	async function member(c: Context): Promise<string | undefined> {
		const id = await getSignedCookie(c, secret, "session");
		return typeof id === "string" ? sessions.get(id) : undefined;
	}

	app.get("/login", (c) => c.html(loginForm()));
	app.post("/login", async (c) => {
		const body = await c.req.parseBody();
		const name = String(body.name ?? "");
		if (members.get(name) === undefined || members.get(name) !== body.password) {
			return c.html(loginForm(name, "Wrong name or password."), 422);
		}
		const id = crypto.randomUUID();
		sessions.set(id, name);
		const secure = site.startsWith("https:");
		await setSignedCookie(c, "session", id, secret, { httpOnly: true, secure, sameSite: "Lax", path: "/" });
		const to = await getSignedCookie(c, secret, "to");
		deleteCookie(c, "to");
		return c.redirect(own(typeof to === "string" ? to : "/", site), 303);
	});

	// Everything below is for members only.
	app.use(async (c, next) => {
		if ((await member(c)) === undefined) {
			const url = new URL(c.req.url);
			// The browser also asks for the icon of the site, and nobody wants to go back to that.
			if (url.pathname !== "/favicon.ico") {
				await setSignedCookie(c, "to", url.pathname + url.search, secret, { httpOnly: true, sameSite: "Lax", path: "/" });
			}
			return c.redirect("/login", 303);
		}
		return next();
	});
	app.get("/", async (c) => c.html(page("Your studio", html`<p>Hello ${await member(c)}</p>`)));
	app.get("/courses", (c) => c.html(page("Courses", html`<p>Month: ${c.req.query("month") ?? "all"}</p>`)));
	app.get("/courses/:name", (c) => c.html(page(c.req.param("name"), html`<p>Two places left.</p>`)));
	return app;
}
