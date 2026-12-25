import { Hono } from "hono";

interface Course {
	free: number;
}

function groupRoute(course: Course): Hono {
	const app = new Hono();
	app.post("/places", async (c) => {
		const { places } = (await c.req.json()) as { places: number };
		if (places > course.free) return c.json({ error: "not enough places" }, 409);
		course.free -= places;
		return c.json({ free: course.free }, 201);
	});
	return app;
}

export { groupRoute };
