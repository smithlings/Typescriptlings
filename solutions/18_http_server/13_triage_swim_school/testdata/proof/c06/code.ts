import { Hono } from "hono";

interface Lessons {
	cancel(code: string): Promise<boolean>;
}

function cancelRoute(lessons: Lessons): Hono {
	const app = new Hono();
	app.get("/cancel/:code", async (c) => {
		const known = await lessons.cancel(c.req.param("code"));
		return known ? c.text("The lesson is cancelled.") : c.text("We do not know this link.", 404);
	});
	return app;
}

export { cancelRoute };
