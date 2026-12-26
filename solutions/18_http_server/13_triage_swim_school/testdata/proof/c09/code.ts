import { Hono } from "hono";

function loginGuard(wrong: Map<string, number>): Hono {
	const app = new Hono();
	app.use("/login", async (c, next) => {
		const address = c.req.header("x-forwarded-for") ?? "unknown";
		if ((wrong.get(address) ?? 0) >= 5) return c.text("Please wait an hour.", 429);
		return next();
	});
	return app;
}

export { loginGuard };
