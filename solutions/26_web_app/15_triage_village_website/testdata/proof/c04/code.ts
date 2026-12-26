import { Hono } from "hono";
import { html, raw } from "hono/html";

interface News {
	read(id: string): Promise<{ title: string; body: string } | undefined>;
}

function newsRoute(news: News): Hono {
	const app = new Hono();
	app.get("/news/:id", async (c) => {
		const item = await news.read(c.req.param("id"));
		if (item === undefined) return c.text("There is no such news.", 404);
		return c.html(html`<article><h1>${item.title}</h1>${raw(item.body)}</article>`);
	});
	return app;
}

export { newsRoute };
