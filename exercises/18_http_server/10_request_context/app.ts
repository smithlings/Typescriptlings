// I AM NOT DONE

// A server handles many requests at once, and their log lines come out mixed.
// With the id of its request on each line, you can still follow one of them.
// AsyncLocalStorage from `node:async_hooks` holds a value for one piece of work
// and for everything that this work calls or awaits:
//
//	const user = new AsyncLocalStorage<string>();
//	user.run("ada", work); // in work, user.getStore() is "ada"
//
// A tool library lends out drills and saws. Its log looks right on a laptop. In
// the shop, the id on a line is often the one of somebody else.
//
// Done when: each line from `log` starts with the id of the right request:
//  - In the app from `createApp`, that is the request that caused the line. A
//    label belongs to the request that queued it, also after the response.
//  - The id is the header x-request-id, or a new one when there is none.
//  - Outside a request, the line starts with "-", also after a request.
//  - `log` still takes only the message, because other packages call it.
//  - Labels are still printed one at a time, also one that comes after a pause.
import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { log, withRequest } from "./log.ts";
import { Queue } from "./queue.ts";

export interface Shop {
	/** Takes the tool off the shelf. */
	take(tool: string): Promise<void>;
	/** Prints the label for the tool. */
	print(tool: string): Promise<void>;
}

export function createApp(shop: Shop): Hono {
	const app = new Hono();
	const labels = new Queue();

	app.use((c, next) => withRequest(c.req.header("x-request-id") ?? randomUUID(), next));

	app.post("/loans/:tool", async (c) => {
		const tool = c.req.param("tool");
		log(`${tool}: asked for`);
		await shop.take(tool);
		log(`${tool}: lent`);
		labels.add(async () => {
			try {
				await shop.print(tool);
				log(`${tool}: label printed`);
			} catch (err) {
				log(`${tool}: no label, ${String(err)}`);
			}
		});
		return c.json({ tool }, 201); // the customer does not wait for the label
	});

	return app;
}
