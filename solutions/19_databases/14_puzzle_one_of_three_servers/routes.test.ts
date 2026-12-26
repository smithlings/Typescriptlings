import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { NightRoutes } from "./routes.ts";

const NIGHT = "2026-05-03";

/** Three servers with one file and one clock. The route service answers when the test says so. */
function bakery(t: TestContext) {
	const folder = mkdtempSync(join(tmpdir(), "bakery-"));
	const connections: DatabaseSync[] = [];
	const clock = { now: Date.UTC(2026, 4, 2, 22) };
	const connect = () => {
		const db = new DatabaseSync(join(folder, "bakery.db"));
		connections.push(db);
		return db;
	};
	const server = (db = connect()) => new NightRoutes(db, () => clock.now);
	t.after(() => {
		for (const db of connections) db.close();
		rmSync(folder, { recursive: true, force: true });
	});
	const calls: PromiseWithResolvers<string>[] = [];
	const ask = () => {
		const call = Promise.withResolvers<string>();
		calls.push(call);
		return call.promise;
	};
	/** From now on nobody waits for a lock, however long a server wanted to. Otherwise each step takes seconds. */
	const impatient = () => {
		for (const db of connections) db.exec("PRAGMA busy_timeout = 0");
	};
	return { a: server(), b: server(), c: server(), server, connect, impatient, clock, calls, ask };
}

const minutes = (n: number): number => n * 60 * 1000;
const settled = async (): Promise<void> => {
	for (let i = 0; i < 5; i++) await setImmediate();
};
/** Starts a run and does not wait for its `ask`, so a run that asks by mistake is counted and does not hang. */
const start = async (run: Promise<void>): Promise<void> => {
	let failed: { error: unknown } | undefined;
	run.catch((error: unknown) => {
		failed = { error };
	});
	await settled();
	if (failed !== undefined) throw failed.error;
};
/** The error of a run, or undefined. The test looks at it later. */
const outcome = (run: Promise<void>): Promise<unknown> =>
	run.then(
		() => undefined,
		(error: unknown) => error,
	);

test("one server asks, and all three have the tours", async (t) => {
	const { a, b, c, calls, ask, clock } = bakery(t);
	assert.equal(a.tours(NIGHT), undefined);
	const first = a.run(NIGHT, ask);
	await settled();
	await start(b.run(NIGHT, ask));
	clock.now += minutes(4);
	await start(c.run(NIGHT, ask));
	await start(a.run(NIGHT, ask));
	assert.equal(calls.length, 1, "the first call can still be running");
	calls[0]?.resolve("north: Ana");
	await first;
	assert.deepEqual(
		[a, b, c].map((s) => s.tours(NIGHT)),
		Array(3).fill("north: Ana"),
	);
	clock.now += minutes(60);
	await start(b.run(NIGHT, ask));
	assert.equal(calls.length, 1, "there are tours for this night");
	assert.equal(b.tours("2026-05-04"), undefined);
	await start(b.run("2026-05-04", ask));
	assert.equal(calls.length, 2, "the next night needs tours of its own");
	calls[1]?.resolve("");
	await settled();
});

test("a server dies, and another one takes over", async (t) => {
	const { a, b, c, server, calls, ask, clock } = bakery(t);
	void a.run(NIGHT, ask);
	clock.now += minutes(9);
	await start(server().run(NIGHT, ask));
	assert.equal(calls.length, 1, "after nine minutes the call can still be running");
	clock.now += minutes(2);
	const second = b.run(NIGHT, ask);
	await settled();
	assert.equal(calls.length, 2, "after eleven minutes the server counts as dead");
	await start(c.run(NIGHT, ask));
	clock.now += minutes(9);
	await start(c.run(NIGHT, ask));
	assert.equal(calls.length, 2, "the second call has ten minutes as well");
	calls[1]?.resolve("north: Ben");
	await second;
	assert.equal(c.tours(NIGHT), "north: Ben");
});

test("tours that a driver has seen do not change when a slow server comes back", async (t) => {
	const { a, b, c, calls, ask, clock } = bakery(t);
	const slow = a.run(NIGHT, ask);
	await settled();
	clock.now += minutes(11);
	const second = b.run(NIGHT, ask);
	await settled();
	calls[1]?.resolve("north: Ben");
	await second;
	assert.equal(c.tours(NIGHT), "north: Ben");
	calls[0]?.resolve("north: Ana");
	await slow;
	assert.equal(c.tours(NIGHT), "north: Ben");
});

test("a slow server comes back while the second call is running", async (t) => {
	const { a, b, c, calls, ask, clock } = bakery(t);
	const slow = a.run(NIGHT, ask);
	await settled();
	clock.now += minutes(11);
	const second = b.run(NIGHT, ask);
	await settled();
	calls[0]?.resolve("north: Ana");
	await slow;
	const seen = c.tours(NIGHT);
	calls[1]?.resolve("north: Ben");
	await second;
	assert.equal(c.tours(NIGHT), seen ?? "north: Ben");
});

test("the second call fails after the slow server has come back", async (t) => {
	const { a, b, c, calls, ask, clock } = bakery(t);
	const slow = a.run(NIGHT, ask);
	await settled();
	clock.now += minutes(11);
	const second = outcome(b.run(NIGHT, ask));
	await settled();
	calls[0]?.resolve("north: Ana");
	await slow;
	const seen = c.tours(NIGHT);
	const down = new Error("the route service is down");
	calls[1]?.reject(down);
	assert.equal(await second, down);
	assert.equal(c.tours(NIGHT), seen, "a driver may have seen them");
	const third = c.run(NIGHT, ask);
	await settled();
	assert.equal(calls.length, seen === undefined ? 3 : 2);
	calls[2]?.resolve("north: Cleo");
	await third;
	assert.equal(a.tours(NIGHT), seen ?? "north: Cleo");
});

test("the file is not locked while the route service is working", async (t) => {
	const { a, connect, calls, ask } = bakery(t);
	const shop = connect();
	shop.exec("CREATE TABLE orders (shop TEXT)");
	const first = a.run(NIGHT, ask);
	await settled();
	shop.exec("INSERT INTO orders VALUES ('Lumen')");
	calls[0]?.resolve("north: Ana");
	await first;
	assert.equal(a.tours(NIGHT), "north: Ana");
});

test("after an error the next run tries again", async (t) => {
	const { a, b, calls, ask } = bakery(t);
	const down = new Error("the route service is down");
	const first = outcome(a.run(NIGHT, ask));
	await settled();
	calls[0]?.reject(down);
	assert.equal(await first, down);
	assert.equal(a.tours(NIGHT), undefined);
	const second = b.run(NIGHT, ask);
	await settled();
	assert.equal(calls.length, 2, "nobody has to wait for ten minutes after an error");
	calls[1]?.resolve("north: Ana");
	await second;
	assert.equal(a.tours(NIGHT), "north: Ana");
});

for (const same of [false, true]) {
	test(`a late error does not end the call of ${same ? "the same server" : "another server"}`, async (t) => {
		const { a, b, c, calls, ask, clock } = bakery(t);
		const slow = outcome(a.run(NIGHT, ask));
		await settled();
		clock.now += minutes(11);
		const second = (same ? a : b).run(NIGHT, ask);
		await settled();
		assert.equal(calls.length, 2);
		const down = new Error("the route service is down");
		calls[0]?.reject(down);
		assert.equal(await slow, down);
		clock.now += minutes(5);
		await start(c.run(NIGHT, ask));
		assert.equal(calls.length, 2, "the second call is only five minutes old");
		calls[1]?.resolve("north: Ben");
		await second;
		assert.equal(c.tours(NIGHT), "north: Ben");
	});
}

test("a night without deliveries has an empty text, and nobody asks again", async (t) => {
	const { a, b, calls, ask, clock } = bakery(t);
	const first = a.run(NIGHT, ask);
	await settled();
	calls[0]?.resolve("");
	await first;
	assert.equal(b.tours(NIGHT), "");
	clock.now += minutes(30);
	await start(b.run(NIGHT, ask));
	assert.equal(calls.length, 1);
});

/** A connection that lets somebody else work after its statement number n. It counts from the moment when `isOn` says so. */
function interrupted(db: DatabaseSync, n: number, isOn: () => boolean, work: () => void): DatabaseSync {
	let left = n;
	const after = <T>(result: T): T => {
		if (isOn() && --left === 0) work();
		return result;
	};
	const counted = new Set<unknown>(["get", "all", "run", "exec"]);
	const watch = <T extends object>(target: T): T =>
		new Proxy(target, {
			get(object, key) {
				const value: unknown = Reflect.get(object, key, object);
				if (typeof value !== "function") return value;
				if (key === "prepare") return (sql: string) => watch(value.call(object, sql));
				if (!counted.has(key)) return value.bind(object);
				return (...args: unknown[]) => after(value.apply(object, args));
			},
		});
	return watch(db);
}

test("two servers begin at the same moment, and one of them asks", async (t) => {
	for (const late of [false, true]) {
		for (let step = 1; step <= 8; step++) {
			const { b, server, connect, impatient, calls, ask, clock } = bakery(t);
			if (late) {
				void outcome(b.run(NIGHT, ask));
				await settled();
				clock.now += minutes(11);
			}
			const before = calls.length;
			// A new server may create tables and prepare statements, so the count starts after that.
			let isOn = false;
			const a = server(
				interrupted(
					connect(),
					step,
					() => isOn,
					() => void outcome(b.run(NIGHT, ask)),
				),
			);
			impatient();
			isOn = true;
			void outcome(a.run(NIGHT, ask));
			await settled();
			// Whoever met a locked database calls again.
			void outcome(a.run(NIGHT, ask));
			void outcome(b.run(NIGHT, ask));
			await settled();
			assert.equal(calls.length - before, 1, `the other server came after statement ${step}: ${calls.length - before} calls`);
			calls.at(-1)?.resolve("north: Ana");
			await settled();
			assert.equal(b.tours(NIGHT), "north: Ana");
		}
	}
});

/** A connection whose statements wait from the moment when `hold` is true, until `go` runs them. */
function heldBack(db: DatabaseSync) {
	const waiting: (() => unknown)[] = [];
	const counted = new Set<unknown>(["get", "all", "run", "exec"]);
	const watch = <T extends object>(target: T): T =>
		new Proxy(target, {
			get(object, key) {
				const value: unknown = Reflect.get(object, key, object);
				if (typeof value !== "function") return value;
				if (key === "prepare") return (sql: string) => watch(value.call(object, sql));
				if (!counted.has(key)) return value.bind(object);
				return (...args: unknown[]) => {
					if (!held.hold) return value.apply(object, args);
					waiting.push(() => value.apply(object, args));
					return { changes: 1 };
				};
			},
		});
	const held = {
		db: watch(db),
		hold: false,
		go(): void {
			try {
				for (const statement of waiting.splice(0)) statement();
			} catch {
				// The file is locked, and a `run` may reject then.
			}
		},
	};
	return held;
}

test("a slow server saves its tours while another one begins", async (t) => {
	for (let step = 1; step <= 8; step++) {
		const { c, server, connect, impatient, calls, ask, clock } = bakery(t);
		const held = heldBack(connect());
		const slow = outcome(server(held.db).run(NIGHT, ask));
		await settled();
		clock.now += minutes(11);

		const file = connect();
		const writes = (): number => Number(file.prepare("SELECT total_changes() AS n").get()?.n);
		let isOn = false;
		let atSave = Number.POSITIVE_INFINITY;
		const other = server(
			interrupted(
				file,
				step,
				() => isOn,
				() => {
					held.go();
					atSave = writes();
				},
			),
		);
		impatient();
		held.hold = true;
		calls[0]?.resolve("north: Ana");
		await slow;
		isOn = true;
		// Nobody can see tours that come after the last write before `ask`. The ones before it count.
		let tooLate = false;
		const second = outcome(
			other.run(NIGHT, () => {
				tooLate = writes() > atSave && c.tours(NIGHT) !== undefined;
				return ask();
			}),
		);
		await settled();
		assert.equal(tooLate, false, `the tours came after statement ${step}, and the server asked again`);
		calls[1]?.resolve("north: Ben");
		await second;
	}
});
