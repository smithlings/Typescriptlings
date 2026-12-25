// Wrong: keeps one stop function for the whole server
// Caught by: when a fan leaves, the server stops listening for that one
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
	let stop = () => {};
	app.get("/news", (c) => {
		const lastId = c.req.header("last-event-id") ?? "";
		const body = new ReadableStream<Uint8Array>({
			start(controller) {
				const send = (item: Item) => controller.enqueue(eventOf(item));
				// Nothing can come between these two, because there is no `await`.
				if (/^\d+$/.test(lastId)) news.after(Number(lastId)).forEach(send);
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
