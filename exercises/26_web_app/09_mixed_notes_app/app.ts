// I AM NOT DONE

// A small notes app, built from the whole chapter: one layout for every
// page, sessions kept on the server, Post/Redirect/Get, forms that come
// back with their errors, a cross-origin guard, and a SQLite store
// (chapter 19) handed to the app when it is built. The files split the
// work the way a real app would: app.ts wires it together and answers
// requests, sessions.ts knows who is signed in, store.ts talks to the
// database, and views.ts turns data into HTML.
//
// Most of it is correct. One test fails, and the page the failure talks
// about is not necessarily where the mistake is. Read the failure, decide
// which layer could produce that output, and check your guess before you
// change anything.
//
// Done when: every test in app.test.ts, which builds the app with
// `createApp`, passes unchanged, and the fix sits where the cause is, so
// nothing else in the app behaves differently.
import type { DatabaseSync } from "node:sqlite";
import { Hono, type MiddlewareHandler } from "hono";
import { Sessions } from "./sessions.ts";
import { NoteStore } from "./store.ts";
import { listPage, loginPage, showPage } from "./views.ts";

export type AppDeps = {
	db: DatabaseSync;
	/** user name to password; a real app stores hashes */
	users: ReadonlyMap<string, string>;
	secret: string;
};

type Env = { Variables: { user: string } };

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

/** Refuses state-changing requests that another origin started. */
const crossOriginGuard: MiddlewareHandler = async (c, next) => {
	if (safeMethods.has(c.req.method)) return next();
	const site = c.req.header("sec-fetch-site");
	if (site === undefined || site === "same-origin" || site === "none") {
		const origin = c.req.header("origin");
		if (origin === undefined || URL.parse(origin)?.host === new URL(c.req.url).host) return next();
	}
	return c.text("cross-origin request refused", 403);
};

export function createApp({ db, users, secret }: AppDeps): Hono<Env> {
	const store = new NoteStore(db);
	const sessions = new Sessions(secret);
	const app = new Hono<Env>();
	app.use(crossOriginGuard);

	app.get("/login", (c) => c.html(loginPage("", "")));
	app.post("/login", async (c) => {
		const body = await c.req.parseBody();
		const name = String(body.name ?? "");
		if (users.get(name) === undefined || users.get(name) !== body.password) {
			return c.html(loginPage(name, "Wrong name or password."), 422);
		}
		await sessions.start(c, name);
		return c.redirect("/", 303);
	});
	app.post("/logout", async (c) => {
		await sessions.end(c);
		return c.redirect("/login", 303);
	});

	const requireUser: MiddlewareHandler<Env> = async (c, next) => {
		const user = await sessions.user(c);
		if (user === undefined) return c.redirect("/login", 303);
		c.set("user", user);
		return next();
	};

	app.get("/", requireUser, (c) => c.html(listPage(c.var.user, store.list(c.var.user))));
	app.post("/notes", requireUser, async (c) => {
		const title = String((await c.req.parseBody()).title ?? "");
		if (title.trim() === "") {
			return c.html(listPage(c.var.user, store.list(c.var.user), title, "Give the note a title."), 422);
		}
		const id = store.add(c.var.user, title.trim());
		return c.redirect(`/notes/${id}`, 303);
	});
	app.get("/notes/:id", requireUser, (c) => {
		const note = store.find(Number(c.req.param("id")), c.var.user);
		if (note === undefined) return c.text("no such note", 404);
		return c.html(showPage(c.var.user, note));
	});
	app.post("/notes/:id/delete", requireUser, (c) => {
		if (!store.remove(Number(c.req.param("id")), c.var.user)) return c.text("no such note", 404);
		return c.redirect("/", 303);
	});
	return app;
}
