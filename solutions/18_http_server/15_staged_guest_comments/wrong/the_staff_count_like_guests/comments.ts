// Wrong: the staff see four comments and read that there are two
// Caught by: stage 3: the staff see everything, and what is hidden
import { type Context, Hono } from "hono";

export interface Options {
	/** Without a key, or with an empty one, nobody is staff. */
	staffKey?: string;
}

export interface Comment {
	id: number;
	name: string;
	text: string;
}

/** What we keep. `guest` never leaves the server: whoever knows it is that guest. */
interface Stored extends Comment {
	guest: string | undefined;
}

const PER_PAGE = 10;

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

export function hutApp({ staffKey }: Options = {}): Hono {
	const app = new Hono();
	const all: Stored[] = [];
	const hidden = new Set<number>();

	const isStaff = (c: Context): boolean => Boolean(staffKey) && c.req.header("x-staff-key") === staffKey;

	/** What this visitor gets to see, in the form in which they see it. Every route that reads starts here. */
	const visible = (c: Context): Comment[] => {
		const staff = isStaff(c);
		const me = c.req.header("x-guest") || undefined;
		return all
			.filter(({ id, guest }) => staff || !hidden.has(id) || (me !== undefined && guest === me))
			.map(({ id, name, text }) => (staff ? { id, name, text, hidden: hidden.has(id) } : { id, name, text }));
	};

	app.post("/comments", async (c) => {
		const body: unknown = await c.req.json().catch(() => undefined);
		if (typeof body !== "object" || body === null) return c.json({ error: "send a name and a text" }, 400);
		const { name, text } = body as Record<string, unknown>;
		if (!isText(name) || !isText(text)) return c.json({ error: "send a name and a text" }, 400);
		const comment = { id: all.length + 1, name, text };
		all.push({ ...comment, guest: c.req.header("x-guest") || undefined });
		return c.json(comment, 201);
	});

	app.get("/comments", (c) => {
		const page = c.req.query("page") ?? "1";
		if (!/^[1-9]\d*$/.test(page)) return c.json({ error: "page is a whole number from 1 on" }, 400);
		const start = (Number(page) - 1) * PER_PAGE;
		const comments = visible(c);
		return c.json({ total: all.length - hidden.size, comments: comments.toReversed().slice(start, start + PER_PAGE) });
	});

	app.get("/comments/:id", (c) => {
		const comment = visible(c).find(({ id }) => `${id}` === c.req.param("id"));
		return comment === undefined ? c.json({ error: "no such comment" }, 404) : c.json(comment);
	});

	app.on(["PUT", "DELETE"], "/comments/:id/hidden", (c) => {
		if (!isStaff(c)) return c.json({ error: "only for the staff" }, 401);
		const comment = all.find(({ id }) => `${id}` === c.req.param("id"));
		if (comment === undefined) return c.json({ error: "no such comment" }, 404);
		if (c.req.method === "PUT") hidden.add(comment.id);
		else hidden.delete(comment.id);
		return c.body(null, 204);
	});

	return app;
}
