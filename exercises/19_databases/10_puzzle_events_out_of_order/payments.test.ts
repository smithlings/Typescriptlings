import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { type PaymentEvent, Payments } from "./payments.ts";

const SECOND = 1_790_000_000;
const failed: PaymentEvent = { id: "evt_1", orderId: "o1", type: "failed", amountCents: 4200, createdAt: SECOND };
const paid: PaymentEvent = { id: "evt_2", orderId: "o1", type: "paid", amountCents: 4200, createdAt: SECOND };
const refund: PaymentEvent = { id: "evt_3", orderId: "o1", type: "refunded", amountCents: 1000, createdAt: SECOND };
const secondRefund: PaymentEvent = { ...refund, id: "evt_4" };

/** What the page says in a few words, such as "paid" or "refunded 1000". */
function shown(payments: Payments, orderId = "o1"): string {
	const page = payments.page(orderId);
	if (page === undefined) return "no order";
	assert.deepEqual([page.orderId, page.totalCents], [orderId, 4200]);
	return page.refundedCents === 0 ? page.status : `${page.status} ${page.refundedCents}`;
}

/** What the page says after each of these events. */
function after(...events: PaymentEvent[]): string[] {
	const payments = new Payments(new DatabaseSync(":memory:"));
	payments.place("o1", 4200);
	return events.map((event) => {
		payments.receive(event);
		return shown(payments);
	});
}

test("events that arrive in their order show on the page", () => {
	assert.deepEqual(after(), []);
	assert.deepEqual(after(failed, paid, refund), ["failed", "paid", "refunded 1000"]);
	const payments = new Payments(new DatabaseSync(":memory:"));
	assert.equal(shown(payments), "no order");
	payments.place("o1", 4200);
	payments.place("o2", 4200);
	payments.receive(paid);
	assert.equal(shown(payments, "o2"), "open", "another order was paid");
	payments.receive(refund);
	payments.receive({ ...refund, id: "evt_5", orderId: "o2", amountCents: 300 });
	assert.deepEqual([shown(payments), shown(payments, "o2")], ["refunded 1000", "refunded 300"], "each order has a refund of its own");
});

test("an event that arrives twice counts once", () => {
	assert.deepEqual(after(paid, refund, refund), ["paid", "refunded 1000", "refunded 1000"]);
});

test("two refunds of the same amount are two refunds", () => {
	assert.deepEqual(after(paid, refund, secondRefund), ["paid", "refunded 1000", "refunded 2000"]);
});

test("an event that comes late does not turn the page back", () => {
	assert.deepEqual(after(refund, paid), ["refunded 1000", "refunded 1000"], "refunded, then paid");
	assert.deepEqual(after(paid, failed), ["paid", "paid"], "paid, then the first try that failed");
	assert.deepEqual(after(paid, refund, paid), ["paid", "refunded 1000", "refunded 1000"], "paid, refunded, paid again");
});

test("the times of the events do not turn the page back either", () => {
	const at = (event: PaymentEvent, seconds: number): PaymentEvent => ({ ...event, createdAt: SECOND + seconds });
	const cases: [PaymentEvent, PaymentEvent, string][] = [
		[at(paid, 0), at(failed, 1), "paid"], // a second click on "pay", and the card said no
		[at(paid, 1), at(failed, 0), "paid"],
		[at(paid, 1), at(refund, 0), "refunded 1000"], // two machines, two clocks
		[at(paid, 0), at(refund, 1), "refunded 1000"],
		[at(failed, 1), at(refund, 0), "refunded 1000"],
	];
	for (const [a, b, want] of cases) {
		for (const order of [
			[a, b],
			[b, a],
		]) {
			const story = order.map((event) => `${event.type} (createdAt ${event.createdAt - SECOND} s)`).join(", then ");
			assert.equal(after(...order).at(-1), want, `these arrived: ${story}`);
		}
	}
});

test("a restart of the server forgets nothing", () => {
	const db = new DatabaseSync(":memory:");
	const yesterday = new Payments(db);
	yesterday.place("o1", 4200);
	yesterday.receive(paid);
	yesterday.receive(refund);
	const today = new Payments(db);
	assert.equal(shown(today), "refunded 1000", "the same database, opened by a new Payments");
	today.receive(refund);
	assert.equal(shown(today), "refunded 1000", "the refund from before the restart came again");
	today.receive(secondRefund);
	assert.equal(shown(today), "refunded 2000");
});

test("a restart does not lose an event that waits for its order", () => {
	const db = new DatabaseSync(":memory:");
	new Payments(db).receive(paid);
	new Payments(db).receive(refund);
	const today = new Payments(db);
	today.place("o1", 4200);
	assert.equal(shown(today), "refunded 1000", "paid and refunded came before the order, with a restart after each of them");
	today.receive(refund);
	assert.equal(shown(today), "refunded 1000", "the refund came again");
});

test("an event that comes before its order is not lost", () => {
	const payments = new Payments(new DatabaseSync(":memory:"));
	try {
		payments.receive(paid);
	} catch (err) {
		assert.fail(`the provider is told to send the event again, and gives up after ten times: ${err}`);
	}
	assert.equal(shown(payments), "no order");
	payments.place("o1", 4200);
	assert.equal(shown(payments), "paid");
	payments.receive(refund);
	assert.equal(shown(payments), "refunded 1000");
});

function orders<T>(items: readonly T[]): T[][] {
	if (items.length === 0) return [[]];
	return items.flatMap((first, i) => orders(items.toSpliced(i, 1)).map((rest) => [first, ...rest]));
}

test("whatever comes first and whatever comes twice, the page ends the same", () => {
	const problems: string[] = [];
	for (const order of orders([failed, paid, refund, secondRefund])) {
		for (const again of order) {
			for (const placedAfter of [0, 2, 5]) {
				const payments = new Payments(new DatabaseSync(":memory:"));
				const steps: (() => void)[] = [...order, again].map((event) => () => payments.receive(event));
				steps.splice(placedAfter, 0, () => payments.place("o1", 4200));
				for (const step of steps) step();
				const names: string[] = [...order, again].map((event) => (event === secondRefund ? "refunded(2)" : event.type));
				names.splice(placedAfter, 0, "PLACED");
				if (shown(payments) !== "refunded 2000") problems.push(`${names.join(", ")}: ${shown(payments)}`);
			}
		}
	}
	const more = problems.length > 5 ? `\nand ${problems.length - 5} more` : "";
	assert.equal(problems.length, 0, `the page should say "refunded 2000":\n${problems.slice(0, 5).join("\n")}${more}`);
});

/** From now on, the write with this number fails, as on a full disk. Returns a function that repairs the disk. */
function failAtWrite(db: DatabaseSync, count: number): () => void {
	let left = count;
	db.function("disk_full", () => (--left === 0 ? 1 : 0));
	const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all();
	for (const { name } of tables) {
		for (const change of ["INSERT", "UPDATE", "DELETE"]) {
			db.exec(`CREATE TEMP TRIGGER "full_${change}_${name}" BEFORE ${change} ON main."${name}" WHEN disk_full()
				BEGIN SELECT RAISE(ABORT, 'the disk is full'); END`);
		}
	}
	return () => {
		left = 0;
	};
}

test("an event whose writing breaks off is right after it comes again", () => {
	for (const placed of ["before", "after"]) {
		for (let write = 1; write <= 6; write++) {
			const db = new DatabaseSync(":memory:");
			const payments = new Payments(db);
			if (placed === "before") payments.place("o1", 4200);
			payments.receive(paid);
			const repair = failAtWrite(db, write);
			let sendAgain = false;
			try {
				payments.receive(refund);
			} catch {
				sendAgain = true;
			}
			repair();
			if (sendAgain) payments.receive(refund);
			if (placed === "after") payments.place("o1", 4200);
			const what = `receive ${sendAgain ? "threw, and the event came again" : "did not throw"}. The order was saved ${placed} it`;
			assert.equal(shown(payments), "refunded 1000", `write number ${write} of the refund failed, and ${what}`);
		}
	}
});
