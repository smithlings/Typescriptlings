// Sound: a middleware works out once who asks, so a new route gets the answer without knowing the headers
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

/** What we keep. `guest` never leaves the server: whoever knows it is that guest. */
interface Visitor {
	staff: boolean;
	guest: string | undefined;
}
type Env = { Variables: { visitor: Visitor } };

interface Stored extends Comment {
	guest: string | undefined;
}

const PER_PAGE = 10;

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

export function hutApp({ staffKey }: Options = {}): Hono<Env> {
	const app = new Hono<Env>();
	const all: Stored[] = [];
	const hidden = new Set<number>();

	app.use(async (c, next) => {
		const staff = Boolean(staffKey) && c.req.header("x-staff-key") === staffKey;
		c.set("visitor", { staff, guest: c.req.header("x-guest") || undefined });
		await next();
	});

	const mayRead = ({ staff, guest }: Visitor, comment: Stored): boolean =>
		staff || !hidden.has(comment.id) || (guest !== undefined && comment.guest === guest);
	const shown = ({ staff }: Visitor, { id, name, text }: Stored) =>
		staff ? { id, name, text, hidden: hidden.has(id) } : { id, name, text };
	const visible = (visitor: Visitor): Comment[] =>
		all.filter((comment) => mayRead(visitor, comment)).map((comment) => shown(visitor, comment));

	app.post("/comments", async (c) => {
		const body: unknown = await c.req.json().catch(() => undefined);
		if (typeof body !== "object" || body === null) return c.json({ error: "send a name and a text" }, 400);
		const { name, text } = body as Record<string, unknown>;
		if (!isText(name) || !isText(text)) return c.json({ error: "send a name and a text" }, 400);
		const comment = { id: all.length + 1, name, text };
		all.push({ ...comment, guest: c.var.visitor.guest });
		return c.json(comment, 201);
	});

	app.get("/comments", (c) => {
		const page = c.req.query("page") ?? "1";
		if (!/^[1-9]\d*$/.test(page)) return c.json({ error: "page is a whole number from 1 on" }, 400);
		const start = (Number(page) - 1) * PER_PAGE;
		const comments = visible(c.var.visitor);
		return c.json({ total: comments.length, comments: comments.toReversed().slice(start, start + PER_PAGE) });
	});

	app.get("/comments/:id", (c) => {
		const comment = visible(c.var.visitor).find(({ id }) => `${id}` === c.req.param("id"));
		return comment === undefined ? c.json({ error: "no such comment" }, 404) : c.json(comment);
	});

	app.on(["PUT", "DELETE"], "/comments/:id/hidden", (c) => {
		if (!c.var.visitor.staff) return c.json({ error: "only for the staff" }, 401);
		const comment = all.find(({ id }) => `${id}` === c.req.param("id"));
		if (comment === undefined) return c.json({ error: "no such comment" }, 404);
		if (c.req.method === "PUT") hidden.add(comment.id);
		else hidden.delete(comment.id);
		return c.body(null, 204);
	});

	return app;
}
