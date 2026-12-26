import { Hono } from "hono";
import type { HtmlEscapedString } from "hono/utils/html";

interface Event {
	title: string;
	date: string;
	text: string;
}

function eventRoutes(events: Event[], eventForm: (error?: string) => HtmlEscapedString): Hono {
	const app = new Hono();
	app.get("/events/new", (c) => c.html(eventForm(c.req.query("error"))));
	app.post("/events", async (c) => {
		const body = await c.req.parseBody();
		const event = { title: String(body.title ?? ""), date: String(body.date ?? ""), text: String(body.text ?? "") };
		if (!/^\d{4}-\d{2}-\d{2}$/.test(event.date)) return c.redirect("/events/new?error=date", 303);
		events.push(event);
		return c.redirect("/events", 303);
	});
	return app;
}

export { eventRoutes };
