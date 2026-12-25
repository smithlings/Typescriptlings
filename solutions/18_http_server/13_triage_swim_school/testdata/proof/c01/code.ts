import { Hono } from "hono";

interface Courses {
	join(course: string, child: string): Promise<boolean>;
}

function signUpRoutes(courses: Courses): Hono {
	const app = new Hono();
	app.post("/courses/:id/children/:child", async (c) => {
		const joined = await courses.join(c.req.param("id"), c.req.param("child"));
		if (!joined) return c.json({ error: "this course is full" });
		return c.json({ joined: true }, 201);
	});
	return app;
}

export { signUpRoutes };
