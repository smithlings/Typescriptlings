// A handler that reaches for its own store or clock cannot be tested: two
// apps share one module-level list, and the output changes every minute.
// What a handler needs is handed to it once, when the app is built: main
// passes the real store and `() => new Date()`, a test passes a fresh store
// and a clock that always says the same moment.
//
//	const app = createApp({ store: new Store(), now: () => new Date() });
//
// This app already takes its dependencies, and its output still follows
// the machine.
//
// Done when: a message posted to the app from `createApp` (with a store
// from `Store`) is stamped with the time from the `now` passed in, and the
// list shows it as "2026-03-01 08:30" in UTC.
import { Hono } from "hono";
import { html } from "hono/html";

export type Message = { text: string; at: Date };

export class Store {
	readonly #messages: Message[] = [];
	add(message: Message): void {
		this.#messages.push(message);
	}
	all(): readonly Message[] {
		return this.#messages;
	}
}

const stamp = (d: Date) => d.toISOString().slice(0, 16).replace("T", " ");

export type Deps = { store: Store; now: () => Date };

const listPage = (store: Store) => html`<ul>${store.all().map((m) => html`<li>${m.text} (${stamp(m.at)})</li>`)}</ul>`;

export function createApp(deps: Deps): Hono {
	const app = new Hono();
	app.get("/feedback", (c) => c.html(listPage(deps.store)));
	app.post("/feedback", async (c) => {
		const text = String((await c.req.parseBody()).text ?? "").trim();
		if (text === "") return c.text("write something first", 422);
		deps.store.add({ text, at: deps.now() });
		return c.redirect("/feedback", 303);
	});
	return app;
}

export function createStaffApp({ store }: { store: Store }): Hono {
	const app = new Hono();
	app.get("/feedback", (c) => c.html(listPage(store)));
	app.get("/feedback/count", (c) => c.text(String(store.all().length)));
	return app;
}
