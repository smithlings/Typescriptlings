// Wrong: what is hidden is gone for good, and the staff cannot bring it back
// Caught by: stage 2: a hidden comment is gone from the list and from the number
import { Hono } from "hono";

export interface Options {
	/** Without a key, or with an empty one, nobody is staff. */
	staffKey?: string;
}

export interface Comment {
	id: number;
	name: string;
	text: string;
}

const PER_PAGE = 10;

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

export function hutApp({ staffKey }: Options = {}): Hono {
	const app = new Hono();
	const all: Comment[] = [];
	const hidden = new Set<number>();

	/** What a visitor gets to see. Every route that reads starts here. */
	const visible = (): Comment[] => all.filter(({ id }) => !hidden.has(id));
	const isStaff = (key: string | undefined): boolean => key !== undefined && key !== "" && key === staffKey;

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
		const comments = visible();
		return c.json({ total: comments.length, comments: comments.toReversed().slice(start, start + PER_PAGE) });
	});

	app.get("/comments/:id", (c) => {
		const comment = visible().find(({ id }) => `${id}` === c.req.param("id"));
		return comment === undefined ? c.json({ error: "no such comment" }, 404) : c.json(comment);
	});

	app.on(["PUT", "DELETE"], "/comments/:id/hidden", (c) => {
		if (!isStaff(c.req.header("x-staff-key"))) return c.json({ error: "only for the staff" }, 401);
		const comment = all.find(({ id }) => `${id}` === c.req.param("id"));
		if (comment === undefined) return c.json({ error: "no such comment" }, 404);
		if (c.req.method === "PUT") all.splice(all.indexOf(comment), 1);
		else hidden.delete(comment.id);
		return c.body(null, 204);
	});

	return app;
}
