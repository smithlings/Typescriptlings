import { Hono } from "hono";
import { html } from "hono/html";

function priceRoute(prices: ReadonlyMap<string, string>): Hono {
	const app = new Hono();
	app.post("/hall/price", async (c) => {
		const evening = String((await c.req.parseBody()).evening ?? "");
		const price = prices.get(evening);
		if (price === undefined) return c.html(html`<p>Please choose an evening.</p>`, 422);
		return c.html(html`<p>The hall costs ${price} on a ${evening}.</p>`);
	});
	return app;
}

export { priceRoute };
