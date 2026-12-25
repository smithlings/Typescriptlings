// Wrong: starts with the item that the fan has seen last
// Caught by: a fan who comes back gets what was missed, and then the rest
import { Hono } from "hono";

export interface Item {
	/** 1, 2, 3 and so on. */
	id: number;
	minute: number;
	text: string;
}

export interface News {
	/** All items with a higher id, in order. */
	after(id: number): Item[];
	/** Calls the listener for each new item, until the function that it returns is called. */
	listen(listener: (item: Item) => void): () => void;
}

const encoder = new TextEncoder();

/** JSON writes a line break as \n, so an item always fits on one line. */
const eventOf = ({ id, minute, text }: Item): Uint8Array => encoder.encode(`id: ${id}\ndata: ${JSON.stringify({ minute, text })}\n\n`);

export function createApp(news: News): Hono {
	const app = new Hono();
	app.get("/news", (c) => {
		const lastId = c.req.header("last-event-id") ?? "";
		let stop = () => {};
		const body = new ReadableStream<Uint8Array>({
			start(controller) {
				const send = (item: Item) => controller.enqueue(eventOf(item));
				// Nothing can come between these two, because there is no `await`.
				if (/^\d+$/.test(lastId)) news.after(Number(lastId) - 1).forEach(send);
				stop = news.listen(send);
			},
			cancel() {
				stop();
			},
		});
		return new Response(body, { headers: { "content-type": "text/event-stream", "cache-control": "no-cache" } });
	});
	return app;
}
