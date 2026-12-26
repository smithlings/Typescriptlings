import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { forecast } from "./weather.ts";

/** A weather service that answers every request with body as JSON. */
async function serve(t: TestContext, body: unknown): Promise<string> {
	const server = createServer((_req, res) => {
		res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(body));
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.closeAllConnections();
		server.close();
	});
	return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

test("a forecast of the right shape is returned", async (t) => {
	const days = [
		{ date: "2026-03-01", celsius: -3 },
		{ date: "2026-03-02", celsius: 0 },
	];
	assert.deepEqual(await forecast(await serve(t, { city: "Oslo", days }), "Oslo"), { city: "Oslo", days });
	assert.deepEqual(await forecast(await serve(t, { city: "Oslo", days: [] }), "Oslo"), { city: "Oslo", days: [] });
});

const good = { date: "2026-03-01", celsius: -3 };
const bad: unknown[] = [
	null,
	"service unavailable",
	{ days: [good] },
	{ city: 7, days: [good] },
	{ city: "Oslo" },
	{ city: "Oslo", days: null },
	{ city: "Oslo", days: { 0: good } },
	{ city: "Oslo", days: [good, null] },
	{ city: "Oslo", days: [good, { date: "2026-03-02" }] },
	{ city: "Oslo", days: [good, { date: "2026-03-02", celsius: "cold" }] },
	{ city: "Oslo", days: [good, { celsius: 4 }] },
];

test("a body that is not a Forecast is refused where it arrives", async (t) => {
	const passed: string[] = [];
	const unclear: string[] = [];
	for (const body of bad) {
		const base = await serve(t, body);
		await forecast(base, "Oslo").then(
			() => passed.push(JSON.stringify(body)),
			(err: unknown) => {
				if (!String(err).includes("unexpected body")) unclear.push(`${JSON.stringify(body)}: ${String(err)}`);
			},
		);
	}
	if (passed.length > 0) assert.fail(`${passed.length} of ${bad.length} bad bodies were returned as a Forecast:\n${passed.join("\n")}`);
	if (unclear.length > 0) assert.fail(`it was refused, but the error does not say "unexpected body":\n${unclear.join("\n")}`);
});
