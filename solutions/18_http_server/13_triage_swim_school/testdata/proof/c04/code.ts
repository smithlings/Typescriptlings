import { Hono } from "hono";

function withCleaning(isClosed: () => boolean): Hono {
	const app = new Hono();
	app.use(async (c, next) => {
		if (isClosed()) {
			c.header("Retry-After", "3600");
			return c.text("We are cleaning the pool.", 503);
		}
		return next();
	});
	return app;
}

export { withCleaning };
