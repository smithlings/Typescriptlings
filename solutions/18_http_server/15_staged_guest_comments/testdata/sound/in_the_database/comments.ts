// Sound: the rule is a view of one query in SQLite, so the server never holds all comments in memory
import { DatabaseSync } from "node:sqlite";
import { type Context, Hono } from "hono";

const PER_PAGE = 10;
const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
/** The id in the address. SQLite would take "01" and "+1" for 1, so everything but a plain number is NULL. */
const idOf = (c: Context): string | null => /^[1-9]\d*$/.exec(c.req.param("id") ?? "")?.[0] ?? null;
const VISIBLE = "FROM comments WHERE ($staff = 1 OR hidden = 0 OR guest = $guest)";

export function hutApp({ staffKey }: { staffKey?: string } = {}): Hono {
	const app = new Hono();
	const db = new DatabaseSync(":memory:");
	db.exec("CREATE TABLE comments (id INTEGER PRIMARY KEY, name TEXT, text TEXT, guest TEXT, hidden INTEGER DEFAULT 0) STRICT");

	const isStaff = (c: Context): boolean => Boolean(staffKey) && c.req.header("x-staff-key") === staffKey;
	// NULL is equal to nothing in SQL, so comments without a guest belong to nobody.
	const visitor = (c: Context) => ({ $staff: isStaff(c) ? 1 : 0, $guest: c.req.header("x-guest") || null });
	const shown = (c: Context, { id, name, text, hidden }: Record<string, unknown>) =>
		isStaff(c) ? { id, name, text, hidden: hidden === 1 } : { id, name, text };

	app.post("/comments", async (c) => {
		const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null;
		const { name, text } = body ?? {};
		if (!isText(name) || !isText(text)) return c.json({ error: "send a name and a text" }, 400);
		const row = db.prepare("INSERT INTO comments (name, text, guest) VALUES (?, ?, ?) RETURNING id, name, text");
		return c.json(row.get(name, text, c.req.header("x-guest") || null), 201);
	});

	app.get("/comments", (c) => {
		const page = c.req.query("page") ?? "1";
		if (!/^[1-9]\d*$/.test(page)) return c.json({ error: "page is a whole number from 1 on" }, 400);
		const total = db.prepare(`SELECT count(*) AS n ${VISIBLE}`).get(visitor(c))?.n;
		const rows = db
			.prepare(`SELECT * ${VISIBLE} ORDER BY id DESC LIMIT ${PER_PAGE} OFFSET $start`)
			.all({ ...visitor(c), $start: Math.min((Number(page) - 1) * PER_PAGE, 2 ** 53) });
		return c.json({ total, comments: rows.map((row) => shown(c, row)) });
	});

	app.get("/comments/:id", (c) => {
		const row = db.prepare(`SELECT * ${VISIBLE} AND id = $id`).get({ ...visitor(c), $id: idOf(c) });
		return row === undefined ? c.json({ error: "no such comment" }, 404) : c.json(shown(c, row));
	});

	app.on(["PUT", "DELETE"], "/comments/:id/hidden", (c) => {
		if (!isStaff(c)) return c.json({ error: "only for the staff" }, 401);
		const { changes } = db.prepare("UPDATE comments SET hidden = ? WHERE id = ?").run(c.req.method === "PUT" ? 1 : 0, idOf(c));
		return changes === 0 ? c.json({ error: "no such comment" }, 404) : c.body(null, 204);
	});

	return app;
}
