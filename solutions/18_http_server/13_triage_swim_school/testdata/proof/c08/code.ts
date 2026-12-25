import { Hono } from "hono";

interface Store {
	read(): Promise<string>;
	write(text: string): Promise<void>;
}

async function timetableRoutes(store: Store): Promise<Hono> {
	let kept = await store.read();
	const app = new Hono();
	app.get("/timetable", (c) => c.text(kept));
	app.put("/timetable", async (c) => {
		const text = await c.req.text();
		await store.write(text);
		kept = text;
		return c.body(null, 204);
	});
	return app;
}

export { timetableRoutes };
