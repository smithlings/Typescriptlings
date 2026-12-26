// Wrong: uses parseInt, which reads 1.5 as 1
// Caught by: an id that is not a whole number of at least 0 counts as no id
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
				const last = Number.parseInt(lastId, 10);
				if (last >= 0) news.after(last).forEach(send);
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
