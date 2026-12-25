// Wrong: text with < is changed when it is saved, although it is "saved as sent"
// Caught by: stage 1: every text is saved as it was sent
import { Hono } from "hono";

interface Comment { id: number; name: string; text: string; hidden: boolean; guest: string | undefined }

const bare = ({ id, name, text }: Comment) => ({ id, name, text });

export function hutApp({ staffKey }: { staffKey?: string } = {}): Hono {
	const app = new Hono();
	const all: Comment[] = [];
	const isStaff = (key: string | undefined): boolean => !!staffKey && key === staffKey;
	const sees = (c: Comment, guest: string | undefined): boolean => !c.hidden || (!!guest && c.guest === guest);
	app.post("/comments", async (c) => {
		const body: unknown = await c.req.json().catch(() => undefined);
		if (typeof body !== "object" || body === null) return c.json({ error: "body" }, 400);
		const { name, text } = body as Record<string, unknown>;
		if (typeof name !== "string" || typeof text !== "string" || !name.trim() || !text.trim()) return c.json({ error: "empty" }, 400);
		const comment: Comment = { id: all.length + 1, name, text, hidden: false, guest: c.req.header("x-guest") || undefined };
		comment.text = comment.text.replaceAll("<", "&lt;");
		all.push(comment);
		return c.json(bare(comment), 201);
	});
	app.get("/comments", (c) => {
		const page = c.req.query("page") ?? "1";
		if (!/^[1-9]\d*$/.test(page)) return c.json({ error: "page" }, 400);
		const staff = isStaff(c.req.header("x-staff-key"));
		const guest = c.req.header("x-guest");
		const seen = all.filter((x) => staff || sees(x, guest)).reverse();
		const start = (Number(page) - 1) * 10;
		return c.json({ total: seen.length, comments: seen.slice(start, start + 10).map((x) => (staff ? { ...bare(x), hidden: x.hidden } : bare(x))) });
	});
	app.get("/comments/:id", (c) => {
		const staff = isStaff(c.req.header("x-staff-key"));
		const found = all.find((x) => String(x.id) === c.req.param("id"));
		if (!found || !(staff || sees(found, c.req.header("x-guest")))) return c.json({ error: "no such comment" }, 404);
		return c.json(staff ? { ...bare(found), hidden: found.hidden } : bare(found));
	});
	app.on(["PUT", "DELETE"], "/comments/:id/hidden", (c) => {
		if (!isStaff(c.req.header("x-staff-key"))) return c.json({ error: "staff only" }, 401);
		const found = all.find((x) => String(x.id) === c.req.param("id"));
		if (!found) return c.json({ error: "no such comment" }, 404);
		found.hidden = c.req.method === "PUT";
		return c.body(null, 204);
	});
	return app;
}
