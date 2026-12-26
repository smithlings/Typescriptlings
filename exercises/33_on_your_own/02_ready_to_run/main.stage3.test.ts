import assert from "node:assert/strict";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import type { ServerResponse } from "node:http";
import { join } from "node:path";
import { test } from "node:test";
import {
	address,
	exitCode,
	mailService,
	pause,
	printed,
	programIn,
	refusesConnections,
	sendHalf,
	until,
	working,
} from "../_kit/program.ts";

// Stage 3 of 3. The mail service has a bad day. It is slow, and then it fails. An order is saved and
// answered all the same, and its answer does not wait for the mail service. When a receipt was not
// sent, stderr has the id of the order. An order that cannot be saved, also because the folder in
// BAKERY_DATA has gone since the start, is answered with status 500. An order whose customer hangs up
// before its end is not saved. Neither gets a receipt. Whatever goes wrong with one order, the program
// goes on, nobody else notices, and SIGTERM ends it as in stage 2, with code 0.

const start = programIn(import.meta.dirname);
const windows = process.platform === "win32"; // it cannot send SIGTERM

test("a receipt that cannot be sent is a line in the log, and nobody else notices", async () => {
	const waiting: ServerResponse[] = [];
	const p = start(working(await mailService((_req, res) => waiting.push(res))));
	const url = await address(p);
	const other = await sendHalf(url);

	const signal = AbortSignal.timeout(5000);
	const sent = fetch(`${url}/orders`, { method: "POST", body: "2 loaves", signal });
	const res = await sent.catch(() => assert.fail("the mail service took its time, and the customer waited for it"));
	assert.equal(res.status, 201, "the order was saved, so the customer gets its id");
	const { id } = (await res.json()) as { id: string };
	(
		await until(
			() => waiting[0],
			10_000,
			() => `BAKERY_MAIL was not asked for a receipt\n${printed(p)}`,
		)
	)
		.writeHead(503)
		.end();

	let ended = false;
	void p.ended.then(() => (ended = true));
	await until(
		() => ended || p.out.stderr.includes(id),
		5000,
		() => `the receipt for order ${id} was not sent, and stderr does not name the order\n${printed(p)}`,
	);
	await pause(200);
	assert.ok(!ended, `one receipt was not sent, and the whole program ended\n${printed(p)}`);
	assert.match(await other.finish(), /^HTTP\/1\.1 201 /, "somebody else was in the middle of an order");
	assert.ok(p.out.stderr.includes(id), `the receipt for order ${id} was not sent, and stderr does not name the order\n${printed(p)}`);
	if (windows) return;
	(
		await until(
			() => waiting[1],
			10_000,
			() => `BAKERY_MAIL was not asked for the second receipt\n${printed(p)}`,
		)
	).end();
	other.socket.destroy();
	p.child.kill("SIGTERM");
	assert.equal(await exitCode(p, 10_000), 0, `a receipt was not sent, and later SIGTERM came: want exit code 0\n${printed(p)}`);
});

test("a customer who hangs up takes nobody else along", async () => {
	let receipts = 0;
	const settings = working(
		await mailService((_req, res) => {
			receipts++;
			res.end();
		}),
	);
	const p = start(settings);
	const url = await address(p);
	const other = await sendHalf(url);
	const gone = await sendHalf(url);
	gone.socket.destroy();
	await pause(500);
	assert.match(await other.finish(), /^HTTP\/1\.1 201 /, `one customer hung up, and another was in the middle of an order\n${printed(p)}`);
	assert.equal((await fetch(`${url}/healthz`)).status, 200);
	const saved = readFileSync(join(settings.BAKERY_DATA, "orders.txt"), "utf8");
	assert.equal(
		saved.split("2 loa").length - 1,
		1,
		`one customer hung up in the middle, one sent the whole order, and orders.txt has:\n${saved}`,
	);
	await pause(200);
	assert.ok(receipts < 2, "a customer who hung up in the middle of an order got a receipt");
});

test("an order that cannot be saved is no success", async () => {
	let receipts = 0;
	const settings = working(
		await mailService((_req, res) => {
			receipts++;
			res.end();
		}),
	);
	const p = start(settings);
	const url = await address(p);
	rmSync(settings.BAKERY_DATA, { recursive: true });
	writeFileSync(settings.BAKERY_DATA, ""); // now nobody can make the folder again
	const sent = fetch(`${url}/orders`, { method: "POST", body: "2 loaves", signal: AbortSignal.timeout(5000) });
	const res = await sent.catch(() => assert.fail(`the folder is gone, and the customer got no answer\n${printed(p)}`));
	assert.equal(res.status, 500, `the folder is gone, and the customer read: ${await res.text()}\n${printed(p)}`);
	assert.equal((await fetch(`${url}/healthz`)).status, 200, "GET /healthz after an order that was not saved");
	await pause(200);
	assert.equal(receipts, 0, "the order was not saved, and the customer got a receipt");
});

test("an order that cannot be saved does not hold the program either", { skip: windows && "Windows cannot send SIGTERM" }, async () => {
	const settings = working(await mailService((_req, res) => res.end()));
	const p = start(settings);
	const url = await address(p);
	const order = await sendHalf(url);
	p.child.kill("SIGTERM");
	await refusesConnections(url);
	rmSync(settings.BAKERY_DATA, { recursive: true });
	writeFileSync(settings.BAKERY_DATA, "");
	assert.match(await order.finish(), /^HTTP\/1\.1 500 /, `SIGTERM came, the folder is gone, and an order was on its way\n${printed(p)}`);
	const answered = Date.now();
	const code = await exitCode(p, 10_000);
	const took = Date.now() - answered;
	assert.ok(took < 3000, `the order got status 500, its customer kept the connection open, and the program ended ${took} ms later`);
	assert.equal(code, 0, `want exit code 0\n${printed(p)}`);
});
