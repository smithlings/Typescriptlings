// POST /reindex takes a list of document ids and pushes each document to
// the search service, which answers 429 Too Many Requests once more than
// four pushes from one client are open at a time. The route answers 200
// with how many it indexed, or 502 with the ids that failed.
//
// Reindexing a handful of documents works. Reindexing the help center,
// about forty documents, answers 502, and the search service logs a burst of
// 429s, though every document on its own pushes fine.
//
// Done when: `reindexApp` pushes every id with the `Push` it is given, never
// has more than `MAX_OPEN` pushes open at once, still pushes that many side
// by side, and answers 200 with the count when every push succeeds.
import { Hono } from "hono";

export type Push = (id: string) => Promise<void>;

export const MAX_OPEN = 4;

async function pushAll(ids: readonly string[], push: Push): Promise<string[]> {
	const failed = new Set<string>();
	let next = 0;
	const worker = async (): Promise<void> => {
		while (next < ids.length) {
			const id = ids[next++]!;
			try {
				await push(id);
			} catch {
				failed.add(id);
			}
		}
	};
	await Promise.all(Array.from({ length: Math.min(MAX_OPEN, ids.length) }, worker));
	return ids.filter((id) => failed.has(id));
}

export function reindexApp(push: Push): Hono {
	return new Hono().post("/reindex", async (c) => {
		const { ids } = await c.req.json<{ ids: string[] }>();
		const failed = await pushAll(ids, push);
		if (failed.length > 0) return c.json({ indexed: ids.length - failed.length, failed }, 502);
		return c.json({ indexed: ids.length }, 200);
	});
}
