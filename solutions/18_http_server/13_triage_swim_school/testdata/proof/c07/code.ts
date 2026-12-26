import { Hono } from "hono";

interface Db {
	child(id: string): Promise<{ name: string; course: string } | undefined>;
	course(id: string): Promise<{ title: string; trainer: string }>;
	trainer(id: string): Promise<{ name: string }>;
}

function childRoute(db: Db): Hono {
	const app = new Hono();
	app.get("/children/:id", async (c) => {
		const child = await db.child(c.req.param("id"));
		if (child === undefined) return c.json({ error: "no such child" }, 404);
		const course = await db.course(child.course);
		const trainer = await db.trainer(course.trainer);
		return c.json({ child: child.name, course: course.title, trainer: trainer.name });
	});
	return app;
}

export { childRoute };
