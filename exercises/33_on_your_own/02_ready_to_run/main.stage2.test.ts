import assert from "node:assert/strict";
import { test } from "node:test";
import {
	address,
	exitCode,
	mailService,
	type Program,
	pause,
	printed,
	programIn,
	refusesConnections,
	sendHalf,
	until,
	working,
} from "../_kit/program.ts";

// Stage 2 of 3. Whoever wants the program to end sends it the signal SIGTERM. Without a listener, as in
// 18_http_server/06_graceful_shutdown, the program is gone at once, in a container a little later, and
// an order on its way with it.
// On SIGTERM it accepts no new connections. It finishes the orders on their way, and their receipts.
// An order is on its way once its headers have arrived. Before that, either end is fine.
// When nothing is left to do it ends with code 0. A connection that is open and asks for nothing does
// not delay that by more than two seconds. What is not finished 5 seconds after the signal is given
// up, and the code is 1.
//
// Skipped on windows: this system cannot send SIGTERM to another program, only end it.

const skip = process.platform === "win32" && "Windows cannot send SIGTERM";
const mail = await mailService((_req, res) => res.end());
const settings = () => working(mail);

// The limits here are looser than the text above, for slow computers.

const start = programIn(import.meta.dirname);

const MAIL_MS = 1000;

/** A mail service that needs a second for a receipt. A receipt has arrived if its sender waited so long. */
async function slowMail(): Promise<{ url: string; arrived: () => boolean }> {
	let arrived = false;
	const url = await mailService(async (req, res) => {
		req.resume();
		await pause(MAIL_MS);
		arrived = !res.destroyed;
		res.end();
	});
	return { url, arrived: () => arrived };
}

test("an order on its way is finished, and then the program ends", { skip }, async () => {
	const slow = await slowMail();
	const p = start(working(slow.url));
	const url = await address(p);
	const order = await sendHalf(url);
	p.child.kill("SIGTERM");
	await refusesConnections(url);
	await pause(200); // the customer is slow
	assert.match(
		await order.finish(),
		/^HTTP\/1\.1 201 /,
		`SIGTERM came while an order was on its way, and its customer needs the answer\n${printed(p)}`,
	);
	const answered = Date.now();
	const code = await exitCode(p, 10_000);
	assert.ok(slow.arrived(), `the order was answered after SIGTERM, and the program ended before its receipt was sent\n${printed(p)}`);
	const took = Date.now() - answered - MAIL_MS;
	assert.ok(took < 3000, `the last receipt was sent, a customer kept the connection open, and the program ended ${took} ms later`);
	assert.equal(code, 0, `want exit code 0\n${printed(p)}`);
});

test("without orders the program ends at once", { skip }, async () => {
	const p = start(settings());
	const res = await fetch(`${await address(p)}/healthz`); // its connection stays open
	await res.text();
	p.child.kill("SIGTERM");
	assert.equal(await exitCode(p, 3000), 0, `want exit code 0 after SIGTERM\n${printed(p)}`);
});

test("a receipt on its way arrives", { skip }, async () => {
	const slow = await slowMail();
	const p = start(working(slow.url));
	const res = await fetch(`${await address(p)}/orders`, { method: "POST", body: "2 loaves" });
	assert.equal(res.status, 201);
	await res.text();
	p.child.kill("SIGTERM"); // the customer has the answer, and the mail service is still busy
	const code = await exitCode(p, 10_000);
	assert.ok(slow.arrived(), `the mail service needs a second for a receipt, and the program ended before that\n${printed(p)}`);
	assert.equal(code, 0, `want exit code 0\n${printed(p)}`);
});

/** Sends SIGTERM and wants the program to give up after 5 seconds. */
async function givesUp(p: Program, what: string): Promise<void> {
	const began = Date.now();
	p.child.kill("SIGTERM");
	const code = await exitCode(p, 9000);
	const took = Date.now() - began;
	assert.ok(took > 4000, `${what}, and the program ended after ${took} ms, want it to wait 5 seconds`);
	assert.equal(code, 1, `${what}, want exit code 1\n${printed(p)}`);
}

test("what never ends does not hold the program for ever", { skip }, async () => {
	const half = start(settings());
	await sendHalf(await address(half));
	let asked = false;
	const silent = await mailService(() => {
		asked = true;
	});
	const receipt = start(working(silent));
	const res = await fetch(`${await address(receipt)}/orders`, { method: "POST", body: "2 loaves" });
	await res.text();
	await until(
		() => asked,
		10_000,
		() => `BAKERY_MAIL was not asked for a receipt\n${printed(receipt)}`,
	);
	await Promise.all([givesUp(half, "an order was not finished"), givesUp(receipt, "a receipt was not finished")]);
});
