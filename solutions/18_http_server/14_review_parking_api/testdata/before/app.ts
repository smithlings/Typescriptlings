import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { HTTPException } from "hono/http-exception";
import type { Store } from "./store.ts";

export function parkingApp(store: Store, staffKey: string): Hono {
	const app = new Hono();

	app.onError((err, c) => {
		if (err instanceof HTTPException) return err.getResponse();
		console.error(err);
		return c.json({ error: "something went wrong, please call the desk" }, 500);
	});

	/** For the signs at the entrance and for the website. */
	app.get("/spaces", async (c) => {
		const spaces = await store.spaces();
		return c.json(spaces.filter((space) => !space.taken));
	});

	app.use("/bookings/*", bearerAuth({ token: staffKey }));

	app.get("/bookings/:id", async (c) => {
		const booking = (await store.bookings()).find(({ id }) => id === c.req.param("id"));
		return booking === undefined ? c.json({ error: "no such booking" }, 404) : c.json(booking);
	});

	return app;
}
