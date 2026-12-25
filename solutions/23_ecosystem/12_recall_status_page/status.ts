// GET /status runs every health check (database, cache, queue) and reports
// each one, so whoever is on call sees at a glance which part is down. The
// load balancer, which shares the requests out among several copies of the
// service, reads the status code: 200 when everything is up, 503 when
// anything is down. A copy that answers 503 gets no more requests.
//
// When the cache went down last night, the page answered 500 and said
// nothing about the database or the queue. An idea from an earlier chapter
// is wrong in this code.
//
// Done when: `statusApp` answers GET /status with 200 and every check "up"
// when all pass, and with 503 and every check marked "up" or "down" when
// any `Check` fails, running every check either way.
import { Hono } from "hono";

export type Check = () => Promise<void>;

export function statusApp(checks: Readonly<Record<string, Check>>): Hono {
	return new Hono().get("/status", async (c) => {
		const names = Object.keys(checks);
		const results = await Promise.allSettled(names.map((name) => checks[name]!()));
		const report = Object.fromEntries(names.map((name, i) => [name, results[i]?.status === "fulfilled" ? "up" : "down"]));
		const allUp = results.every((r) => r.status === "fulfilled");
		return c.json(report, allUp ? 200 : 503);
	});
}
