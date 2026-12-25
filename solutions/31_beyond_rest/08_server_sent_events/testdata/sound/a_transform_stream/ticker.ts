// Sound: a transform stream and its writer, which notices when the reader has left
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
		const { readable: body, writable } = new TransformStream<Uint8Array, Uint8Array>({}, undefined, { highWaterMark: 1000 });
		const writer = writable.getWriter();
		const send = (item: Item) => void writer.write(eventOf(item)).catch(() => {});
		if (/^\d+$/.test(lastId)) for (const item of news.after(Number(lastId))) send(item);
		const stop = news.listen(send);
		writer.closed.catch(() => {}).finally(stop);
		return new Response(body, { headers: { "content-type": "text/event-stream", "cache-control": "no-cache" } });
	});
	return app;
}
