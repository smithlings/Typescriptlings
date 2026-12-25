// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { test } from "node:test";
import { exportApp, type Mark } from "../export.ts";

const turn = (): Promise<void> => new Promise((r) => setImmediate(r));
async function follow(app: ReturnType<typeof exportApp>, res: Response): Promise<Response> {
	const at = res.headers.get("location") ?? "";
	for (let i = 0; i < 100 && res.status === 202; i++) {
		await turn();
		res = await app.request(at);
	}
	return res;
}
const post = async (app: ReturnType<typeof exportApp>, year: string): Promise<Response> =>
	app.request(`/exports/${year}`, { method: "POST" });
const mark = (subject: string): Mark[] => [{ pupil: "A", subject, mark: 1 }];
test("probe: after the lock is gone, a new click gets the file (one_failure_for_ever)", async () => {
	let locked = true;
	const app = exportApp({
		marksOf: async (y) => {
			if (locked) throw new Error("locked");
			return mark(y);
		},
		log: () => {},
	});
	assert.ok((await follow(app, await post(app, "2026"))).status >= 500);
	locked = false;
	assert.equal((await follow(app, await post(app, "2026"))).status, 200);
});
test("probe: two exports at once do not mix (one_place_for_all_exports)", async () => {
	const app = exportApp({ marksOf: async (y) => mark(y), log: () => {} });
	const [a, b] = await Promise.all([post(app, "2025"), post(app, "2026")]);
	assert.match(await (await follow(app, a)).text(), /2025/);
	assert.match(await (await follow(app, b)).text(), /2026/);
});
