import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { HTTPException } from "hono/http-exception";
import type { Store } from "./store.ts";

export function parkingApp(store: Store, staffKey: string): Hono {
	const app = new Hono();

	app.onError((err, c) => {
		if (err instanceof HTTPException) return err.getResponse();
		console.error(err);
		return c.json({ error: `something went wrong, please call the desk: ${err.message}` }, 500);
	});

	/** For the signs at the entrance and for the website. */
	app.get("/spaces", async (c) => {
		const wanted = c.req.query("level");
		const level = Number(wanted);
		if (wanted !== undefined && !Number.isInteger(level)) return c.json({ error: "level is a whole number" }, 400);
		const spaces = await store.spaces();
		c.header("Access-Control-Allow-Origin", "*");
		return c.json(spaces.filter((space) => !space.taken && (wanted === undefined || space.level === level)));
	});

	/** For the tablet at the desk. */
	app.delete("/bookings/:id", async (c) => {
		await store.cancel(c.req.param("id"));
		return c.body(null, 204);
	});

	app.use("/bookings/*", bearerAuth({ token: staffKey }));

	app.get("/bookings/:id", async (c) => {
		const booking = (await store.bookings()).find(({ id }) => id === c.req.param("id"));
		return booking === undefined ? c.json({ error: "no such booking" }, 404) : c.json(booking);
	});

	return app;
}
