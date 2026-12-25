// With server-sent events a page asks once for the news of a match, and the answer does
// not end: the server writes text whenever something happens. An empty line ends an event:
//
//	id: 7
//	data: {"minute":12,"text":"Goal!"}
//
// In a browser, `new EventSource("/news")` reads this. If the connection breaks, it
// connects again by itself, and the header `Last-Event-ID` has the last id that it has
// seen. In the train that happens all the time, and fans miss the goals.
//
// The body of a Response can be a stream. `start` runs at once, `enqueue` sends bytes,
// and `cancel` runs when the reader has left:
//	new ReadableStream<Uint8Array>({ start(controller) { ... }, cancel() { ... } })
//
// Done when: `createApp` answers GET /news with the `News` of the match:
//  - The type is `text/event-stream`. Each event has the id of the `Item`, and its
//    minute and text as JSON.
//  - A fan with a `Last-Event-ID` first gets all that came after it, then what is new,
//    each item once and in order. Without a whole number of at least 0, only what is new.
//  - When a fan leaves, the server stops listening for that fan, and only for that one.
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
