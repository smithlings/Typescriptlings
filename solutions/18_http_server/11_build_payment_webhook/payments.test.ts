import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { type Deps, type Payment, paymentsApp } from "./payments.ts";

const SECRET = "whsec_for_tests_only";
const NOW = 1_790_000_000_000;

function school(changes: Partial<Deps> = {}) {
	const enrolled: Payment[] = [];
	const receipts: Payment[] = [];
	const logged: unknown[] = [];
	const app = paymentsApp({
		secret: SECRET,
		now: () => NOW,
		enrol: async (payment) => void enrolled.push(payment),
		sendReceipt: async (payment) => void receipts.push(payment),
		log: (err) => logged.push(err),
		...changes,
	});
	return { app, enrolled, receipts, logged };
}
type App = ReturnType<typeof paymentsApp>;

/** One call of the provider. Everything in changes replaces what an honest call has. */
async function call(app: App, body: string, changes: { ageSeconds?: number; time?: string; signature?: string } = {}): Promise<number> {
	const time = changes.time ?? String(NOW / 1000 - (changes.ageSeconds ?? 0));
	const signature = changes.signature ?? createHmac("sha256", SECRET).update(`${time}.${body}`).digest("hex");
	const headers = { "content-type": "application/json", "x-pay-time": time, "x-pay-signature": signature };
	const answer = Promise.resolve(app.request("/webhooks/payments", { method: "POST", headers, body }));
	return (await answer).status;
}

const event = (id: string, data: unknown = { student: "S-9", course: "Greek A1", amount: 95 }, type = "payment.succeeded"): string =>
	JSON.stringify({ id, type, data });
/** Everything that JSON knows except a text and a number, and undefined for a field that is not there. */
const NEITHER = [undefined, null, true, [], ["S-9"], {}];
const ok = (status: number): boolean => status >= 200 && status < 300;

async function settle(): Promise<void> {
	for (let i = 0; i < 20; i++) await delay(1);
}

test("part 1: an honest call is let in, as the provider wrote it", async () => {
	const { app } = school();
	const bodies = [
		event("evt_5", { student: "S-9", amount: 95 }, "payment.refunded"),
		event("evt_6", undefined, "payout.created"),
		`{ "id": "evt_80",  "type": "payment.refunded",
  "data": { "student": "S-204", "amount": 120.0 } }`,
		'{"type":"payment.refunded","id":"evt_82","data":{"student":"Zo\\u00eb \\/ Max","amount":6.41e1}}',
	];
	for (const body of bodies) {
		const status = await call(app, body);
		assert.ok(ok(status), `want a 2xx status, got ${status} for ${body}`);
	}
});

test("part 1: a call with a wrong signature or time gets 401", async () => {
	const { app, enrolled, receipts } = school();
	const real = createHmac("sha256", SECRET)
		.update(`${NOW / 1000}.${event("evt_1")}`)
		.digest("hex");
	const cheaper = event("evt_1", { student: "S-9", course: "Greek A1", amount: 1 });
	assert.equal(await call(app, cheaper, { signature: real }), 401, "the signature of another body");
	assert.equal(await call(app, event("evt_1"), { signature: "" }), 401, "an empty signature");
	assert.equal(await call(app, event("evt_1"), { signature: "f".repeat(64) }), 401, "a made-up signature");
	assert.equal(await call(app, event("evt_1"), { signature: `${real}zz` }), 401, "a right signature with something behind it");
	assert.equal(await call(app, "not even JSON", { signature: real }), 401, "a body that is no JSON, not signed");
	const bare = await app.request("/webhooks/payments", { method: "POST", body: event("evt_1") });
	assert.equal(bare.status, 401, "neither a signature nor a time");
	for (const time of ["", "soon"]) assert.equal(await call(app, event("evt_1"), { time }), 401, `the time ${JSON.stringify(time)}`);
	await settle();
	assert.deepEqual([enrolled, receipts], [[], []]);
});

test("part 1: a call that was recorded is refused later", async () => {
	const { app } = school();
	const refund = event("evt_5", { student: "S-9" }, "payment.refunded");
	for (const ageSeconds of [301, 86_400, -301]) {
		assert.equal(await call(app, refund, { ageSeconds }), 401, `a call that is ${ageSeconds} seconds old`);
	}
	for (const ageSeconds of [299, -299]) {
		assert.ok(ok(await call(app, refund, { ageSeconds })), `a call that is ${ageSeconds} seconds old`);
	}
});

test("part 1: a signed body that is no event gets 400", async () => {
	const { app } = school();
	const nonsense = [
		"",
		"{",
		"null",
		"[]",
		'"evt_1"',
		...[7, ...NEITHER].map((id) => JSON.stringify({ id, type: "payment.refunded" })),
		...[7, ...NEITHER].map((type) => JSON.stringify({ id: "evt_1", type })),
	];
	for (const body of nonsense) assert.equal(await call(app, body), 400, `the signed body ${JSON.stringify(body)}`);
});

test("a payment gives the student the place and a receipt", async () => {
	const { app, enrolled, receipts } = school();
	const status = await call(app, event("evt_1"));
	assert.ok(ok(status), `want a 2xx status, got ${status}`);
	await settle();
	assert.deepEqual(enrolled, [{ student: "S-9", course: "Greek A1", amountCents: 9500 }]);
	assert.deepEqual(receipts, enrolled);
});

test("an event is accepted as the provider wrote it", async () => {
	const { app, enrolled } = school();
	const sample = `{ "id": "evt_81", "type": "payment.succeeded",
  "data": { "student": "S-204", "course": "Spanish B1", "amount": 120.0 } }`;
	assert.equal(ok(await call(app, sample)), true, "the event of PROVIDER.md was refused");
	const other = '{"type":"payment.succeeded","id":"evt_82","data":{"student":"Zo\\u00eb \\/ Max","course":"Français","amount":6.41e1}}';
	assert.equal(ok(await call(app, other)), true, `${other} was refused`);
	assert.deepEqual(enrolled, [
		{ student: "S-204", course: "Spanish B1", amountCents: 12000 },
		{ student: "Zoë / Max", course: "Français", amountCents: 6410 },
	]);
});

test("a forged call does not use up the id of the real one", async () => {
	const { app, enrolled } = school();
	assert.equal(await call(app, event("evt_1"), { signature: "f".repeat(64) }), 401);
	assert.equal(await call(app, event("evt_1"), { ageSeconds: 400 }), 401);
	assert.ok(ok(await call(app, event("evt_1"))), "the real event with this id, after the forged ones");
	assert.equal(enrolled.length, 1, "the real event with this id came after the forged ones, and the student has no place");
});

test("an event that comes again does nothing", async () => {
	const { app, enrolled, receipts } = school();
	for (const ageSeconds of [90, 60, 0]) assert.ok(ok(await call(app, event("evt_1"), { ageSeconds })));
	assert.ok(ok(await call(app, event("evt_2"))));
	await settle();
	assert.equal(enrolled.length, 2, "evt_1 came three times, evt_2 once");
	assert.equal(receipts.length, 2, "evt_1 came three times, evt_2 once");
});

test("the answer does not wait for the receipt", async () => {
	const { app } = school({ sendReceipt: () => new Promise(() => {}) });
	const { promise: tooLong, resolve } = Promise.withResolvers<undefined>();
	const clock = setTimeout(resolve, 2000, undefined);
	const status = await Promise.race([call(app, event("evt_1")), tooLong]);
	clearTimeout(clock);
	assert.ok(status !== undefined, "the mail server is slow, and the provider got no answer");
	assert.ok(ok(status), `want a 2xx status, got ${status}`);
});

test("a receipt that fails is logged, and the payment counts", async () => {
	const down = new Error("mail server down");
	const { app, enrolled, logged } = school({ sendReceipt: () => Promise.reject(down) });
	assert.ok(ok(await call(app, event("evt_1"))));
	assert.ok(ok(await call(app, event("evt_1"))));
	await settle();
	assert.equal(enrolled.length, 1);
	assert.deepEqual(logged, [down]);
});

test("a payment whose enrolment failed is taken when it comes again", async () => {
	const enrolled: Payment[] = [];
	let down = true;
	const enrol = async (payment: Payment): Promise<void> => {
		if (down) throw new Error("the database is restarting");
		enrolled.push(payment);
	};
	const { app, receipts } = school({ enrol });
	const status = await call(app, event("evt_1"));
	assert.ok(status >= 500, `the student has no place, and the provider was told ${status}`);
	down = false;
	assert.ok(ok(await call(app, event("evt_1"))));
	await settle();
	assert.equal(enrolled.length, 1, "the event came again, and the student still has no place");
	assert.equal(receipts.length, 1);
});

test("two deliveries at the same moment enrol once and mail once", async () => {
	for (const works of [true, false]) {
		const { promise, resolve, reject } = Promise.withResolvers<void>();
		let calls = 0;
		const { app, receipts } = school({
			enrol: () => {
				calls++;
				return promise;
			},
		});
		const both = Promise.all([call(app, event("evt_1")), call(app, event("evt_1"))]);
		await settle();
		if (works) resolve();
		else reject(new Error("the database is restarting"));
		const answers = await both;
		await settle();
		assert.equal(calls, 1, `enrol was called ${calls} times for one event`);
		assert.equal(receipts.length, works ? 1 : 0, `receipts, when the enrolment ${works ? "worked" : "failed"}`);
		if (works) assert.ok(answers.some(ok), `the student has the place, and the two deliveries were told ${answers.join(" and ")}`);
		if (!works) assert.ok(!answers.some(ok), `the enrolment failed, and the two deliveries were told ${answers.join(" and ")}`);
	}
});

test("a payment without its data gets 400", async () => {
	const { app, enrolled } = school();
	const good = { student: "S-9", course: "Greek A1", amount: 95 };
	const wrong: unknown[] = [null, [], {}, "S-9"];
	for (const value of [9, ...NEITHER]) wrong.push({ ...good, student: value }, { ...good, course: value });
	for (const value of ["a lot", "95", ...NEITHER]) wrong.push({ ...good, amount: value });
	for (const [i, data] of wrong.entries()) assert.equal(await call(app, event(`evt_${i}`, data)), 400, `the data ${JSON.stringify(data)}`);
	assert.equal(enrolled.length, 0);
});
