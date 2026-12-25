// Wrong: trusts every form of our site, but after a wrong password that form carries the address of a stranger
// Caught by: no form on another website leads there after a wrong password and our own form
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

/**
 * The full address to go to: next when it is on this site, otherwise the home
 * page. It returns the address that was checked and not next itself, because the
 * browser would read next again.
 */
function onThisSite(next: string, site: string): string {
	const url = URL.parse(next, site);
	const home = new URL("/", site);
	// Not the origin: for blob:https://studio.example/pay that is the origin of the address inside.
	return url !== null && url.protocol === home.protocol && url.host === home.host ? url.href : home.href;
}

function loginForm(next: string, name = "", error = ""): Html {
	return page(
		"Sign in",
		html`<p>${error}</p>
<form method="post" action="/login">
<input type="hidden" name="next" value="${next}">
<input name="name" value="${name}"><input name="password" type="password"><button>Sign in</button>
</form>`,
	);
}

export function createApp({ site, members, secret }: Studio): Hono {
	const sessions = new Map<string, string>();
	const app = new Hono();

	async function member(c: Context): Promise<string | undefined> {
		const id = await getSignedCookie(c, secret, "session");
		return typeof id === "string" ? sessions.get(id) : undefined;
	}

	app.get("/login", (c) => c.html(loginForm(onThisSite(c.req.query("next") ?? "/", site))));
	app.post("/login", async (c) => {
		const body = await c.req.parseBody();
		const name = String(body.name ?? "");
		const wanted = String(body.next ?? "/");
		if (members.get(name) === undefined || members.get(name) !== body.password) {
			return c.html(loginForm(wanted, name, "Wrong name or password."), 422);
		}
		const id = crypto.randomUUID();
		sessions.set(id, name);
		const secure = site.startsWith("https:");
		await setSignedCookie(c, "session", id, secret, { httpOnly: true, secure, sameSite: "Lax", path: "/" });
		return c.redirect(c.req.header("origin") === site ? wanted : "/", 303);
	});

	// Everything below is for members only.
	app.use(async (c, next) => {
		if ((await member(c)) === undefined) {
			const { pathname, search } = new URL(c.req.url);
			return c.redirect(`/login?${new URLSearchParams({ next: pathname + search })}`, 303);
		}
		return next();
	});
	app.get("/", async (c) => c.html(page("Your studio", html`<p>Hello ${await member(c)}</p>`)));
	app.get("/courses", (c) => c.html(page("Courses", html`<p>Month: ${c.req.query("month") ?? "all"}</p>`)));
	app.get("/courses/:name", (c) => c.html(page(c.req.param("name"), html`<p>Two places left.</p>`)));
	return app;
}
