import { Hono } from "hono";

interface Course {
	id: number;
	school: string;
	title: string;
}

function courseRoute(courses: Map<number, Course>, school: string): Hono {
	const app = new Hono();
	app.get("/courses/:id", (c) => {
		const course = courses.get(Number(c.req.param("id")));
		if (course === undefined || course.school !== school) return c.json({ error: "no such course" }, 404);
		return c.json(course);
	});
	return app;
}

export { courseRoute };
