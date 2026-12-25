import { Hono } from "hono";

interface Badges {
	award(child: string): Promise<void>;
}

function trainerRoutes(isTrainer: (key: string | undefined) => boolean, badges: Badges): Hono {
	const app = new Hono();
	app.use("/badges/*", async (c, next) => {
		if (!isTrainer(c.req.header("x-key"))) {
			c.json({ error: "only for trainers" }, 403);
		}
		await next();
	});
	app.put("/badges/:child", async (c) => {
		await badges.award(c.req.param("child"));
		return c.body(null, 204);
	});
	return app;
}

export { trainerRoutes };
