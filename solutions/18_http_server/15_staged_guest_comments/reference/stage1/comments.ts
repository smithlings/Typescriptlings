import { Hono } from "hono";

export interface Comment {
	id: number;
	name: string;
	text: string;
}

const PER_PAGE = 10;

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

export function hutApp(): Hono {
	const app = new Hono();
	const all: Comment[] = [];

	app.post("/comments", async (c) => {
		const body: unknown = await c.req.json().catch(() => undefined);
		if (typeof body !== "object" || body === null) return c.json({ error: "send a name and a text" }, 400);
		const { name, text } = body as Record<string, unknown>;
		if (!isText(name) || !isText(text)) return c.json({ error: "send a name and a text" }, 400);
		const comment = { id: all.length + 1, name, text };
		all.push(comment);
		return c.json(comment, 201);
	});

	app.get("/comments", (c) => {
		const page = c.req.query("page") ?? "1";
		if (!/^[1-9]\d*$/.test(page)) return c.json({ error: "page is a whole number from 1 on" }, 400);
		const start = (Number(page) - 1) * PER_PAGE;
		return c.json({ total: all.length, comments: all.toReversed().slice(start, start + PER_PAGE) });
	});

	app.get("/comments/:id", (c) => {
		const comment = all.find(({ id }) => `${id}` === c.req.param("id"));
		return comment === undefined ? c.json({ error: "no such comment" }, 404) : c.json(comment);
	});

	return app;
}
