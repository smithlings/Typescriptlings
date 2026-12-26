import assert from "node:assert/strict";
import { test } from "node:test";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { type PriceStore, Prices } from "./prices.ts";

/** A write that takes a moment, as in a database. */
async function quick(store: () => void): Promise<void> {
	await turns();
	store();
	await turns();
}

/** A store in which the test decides when a read ends. A read gives the price at the time when it began. */
function shop(start: Record<string, number>, write = quick) {
	const stored = new Map(Object.entries(start));
	const reads: { article: string; finish: () => void; fail: () => void }[] = [];
	const store: PriceStore = {
		read(article) {
			const cents = stored.get(article) ?? 0;
			const { promise, resolve, reject } = Promise.withResolvers<number>();
			reads.push({ article, finish: () => resolve(cents), fail: () => reject(new Error("the database is busy")) });
			return promise;
		},
		write: (article, cents) => write(() => stored.set(article, cents)),
	};
	return { prices: new Prices(store), reads };
}

async function turns(): Promise<void> {
	for (let i = 0; i < 20; i++) await Promise.resolve();
}

/** What a visitor sees now, if every read that is asked for from here on is quick. */
async function visit({ prices, reads }: ReturnType<typeof shop>, article = "sofa"): Promise<number> {
	const from = reads.length;
	const price = prices.show(article);
	await turns();
	for (const read of reads.slice(from)) read.finish();
	return price;
}

test("the new price stays, also when a slow visit began before the change", { timeout: 5_000 }, async () => {
	const s = shop({ sofa: 89_900 });
	const slow = s.prices.show("sofa");
	await turns();
	await s.prices.change("sofa", 79_900);
	assert.equal(await visit(s), 79_900, "the owner looks at the page right after the change");
	s.reads[0]?.finish();
	await slow;
	await turns();
	assert.equal(await visit(s), 79_900, "the slow visit is over, and the next visitor sees the old price");
	assert.equal(await visit(s), 79_900);
});

test("the same when nobody looks right after the change", { timeout: 5_000 }, async () => {
	const s = shop({ sofa: 89_900 });
	const slow = s.prices.show("sofa");
	await turns();
	await s.prices.change("sofa", 79_900);
	s.reads[0]?.finish();
	await slow;
	await turns();
	assert.equal(await visit(s), 79_900, "the slow visit is over, and the next visitor sees the old price");
});

test("the same when the slow visit began during the change", { timeout: 5_000 }, async () => {
	const s = shop({ sofa: 89_900 });
	const change = s.prices.change("sofa", 79_900);
	const slow = s.prices.show("sofa");
	await turns();
	await change;
	for (const read of s.reads) read.finish();
	await slow;
	await turns();
	assert.equal(await visit(s), 79_900, "the change is over, and the next visitor sees the old price");
});

test("two slow visits and two changes, and the reads end in any order", { timeout: 20_000 }, async () => {
	for (const order of [
		[0, 1, 2],
		[0, 2, 1],
		[1, 0, 2],
		[1, 2, 0],
		[2, 0, 1],
		[2, 1, 0],
	]) {
		const s = shop({ sofa: 89_900 });
		const visits = [s.prices.show("sofa")];
		await turns();
		await s.prices.change("sofa", 79_900);
		visits.push(s.prices.show("sofa"));
		await turns();
		await s.prices.change("sofa", 69_900);
		visits.push(s.prices.show("sofa"));
		await turns();
		for (const i of order) {
			s.reads[i]?.finish();
			await turns();
		}
		assert.equal(await visits[2], 69_900, "this visitor came after both changes");
		assert.equal(await visit(s), 69_900, `the reads ended in the order ${order.map((i) => i + 1).join(", ")}`);
	}
});

test("two changes at the same time, and the answer to the first one comes last", { timeout: 5_000 }, async () => {
	const answers: (() => void)[] = [];
	const s = shop({ sofa: 89_900 }, (store) => {
		store();
		const { promise, resolve } = Promise.withResolvers<void>();
		answers.push(resolve);
		return promise;
	});
	const both = [s.prices.change("sofa", 79_900), s.prices.change("sofa", 69_900)];
	// If the second change waits for the first one, its answer can only come later.
	for (const i of [1, 0, 1]) {
		await turns();
		answers[i]?.();
	}
	await Promise.all(both);
	assert.equal(await visit(s), 69_900, "both changes are over, 69900 is in the store, and the visitor sees another price");
});

test("a change that fails leaves the old price", { timeout: 5_000 }, async () => {
	let busy = true;
	const s = shop({ sofa: 89_900 }, async (store) => {
		if (!busy) return quick(store);
		await turns();
		throw new Error("the database is busy");
	});
	await visit(s);
	await assert.rejects(s.prices.change("sofa", 79_900), /busy/);
	assert.equal(await visit(s), 89_900, "the store still has 89900");
	const known = s.reads.length;
	for (let i = 0; i < 3; i++) assert.equal(await visit(s), 89_900);
	assert.equal(s.reads.length, known, "since the change that failed, every visitor asks the store");
	busy = false;
	await s.prices.change("sofa", 79_900);
	assert.equal(await visit(s), 79_900, "the store works again, and the owner tries once more");
});

test("two changes at the same time, and the first one fails after the second one is over", { timeout: 5_000 }, async () => {
	const answers: (() => void)[] = [];
	const s = shop({ sofa: 89_900 }, (store) => {
		const { promise, resolve, reject } = Promise.withResolvers<void>();
		const first = answers.length === 0;
		if (!first) store();
		answers.push(first ? () => reject(new Error("the database is busy")) : resolve);
		return promise;
	});
	await visit(s);
	const both = Promise.allSettled([s.prices.change("sofa", 79_900), s.prices.change("sofa", 69_900)]);
	// If the second change waits for the first one, its answer can only come later.
	for (const i of [1, 0, 1]) {
		await turns();
		answers[i]?.();
	}
	assert.deepEqual(
		(await both).map(({ status }) => status),
		["rejected", "fulfilled"],
	);
	assert.equal(await visit(s), 69_900, "69900 is in the store, and the visitor sees another price");
});

test("a price that does not change is read once", { timeout: 5_000 }, async () => {
	const s = shop({ sofa: 89_900, lamp: 4_900 });
	for (let i = 0; i < 3; i++) assert.equal(await visit(s), 89_900);
	await s.prices.change("sofa", 79_900);
	for (let i = 0; i < 3; i++) {
		assert.equal(await visit(s), 79_900);
		assert.equal(await visit(s, "lamp"), 4_900);
	}
	const count = (article: string) => s.reads.filter((read) => read.article === article).length;
	assert.ok(count("sofa") <= 2, `the sofa had two prices, and it was read ${count("sofa")} times`);
	assert.equal(count("lamp"), 1, "how often the lamp was read");
});

test("an article that is free is read once", { timeout: 5_000 }, async () => {
	const s = shop({ sample: 0 });
	for (let i = 0; i < 3; i++) assert.equal(await visit(s, "sample"), 0);
	assert.equal(s.reads.length, 1);
});

test("a price becomes known, also when another article changed during the read", { timeout: 5_000 }, async () => {
	const s = shop({ sofa: 89_900, lamp: 4_900 });
	const slow = s.prices.show("sofa");
	await turns();
	await s.prices.change("lamp", 3_900);
	s.reads[0]?.finish();
	assert.equal(await slow, 89_900);
	await visit(s);
	assert.equal(s.reads.length, 1, "only the lamp changed, and the sofa was read again");
});

test("the first of two slow reads makes the price known", { timeout: 5_000 }, async () => {
	const s = shop({ sofa: 89_900 });
	const first = s.prices.show("sofa");
	await turns();
	const second = s.prices.show("sofa");
	await turns();
	const before = s.reads.length;
	s.reads[0]?.finish();
	await first;
	await turns();
	const third = s.prices.show("sofa");
	await turns();
	assert.equal(s.reads.length, before, "one visitor has the price, and the next one had to wait for the store");
	for (const read of s.reads) read.finish();
	assert.deepEqual(await Promise.all([second, third]), [89_900, 89_900]);
});

test("a read that fails is not remembered", { timeout: 5_000 }, async () => {
	const s = shop({ sofa: 89_900 });
	const unlucky = s.prices.show("sofa");
	await turns();
	s.reads[0]?.fail();
	await assert.rejects(unlucky, /busy/);
	assert.equal(await visit(s), 89_900);
});

test("a slow read that began before the change fails after it", { timeout: 5_000 }, async () => {
	const s = shop({ sofa: 89_900 });
	const unlucky = s.prices.show("sofa").catch(() => 0);
	await turns();
	await s.prices.change("sofa", 79_900);
	assert.equal(await visit(s), 79_900);
	const known = s.reads.length;
	s.reads[0]?.fail();
	await unlucky;
	await turns();
	assert.equal(await visit(s), 79_900);
	assert.equal(s.reads.length, known, "the new price was known, and the old read that failed threw it away");
});

test("20,000 changes of one article take no more memory than a few", { timeout: 30_000 }, async () => {
	setFlagsFromString("--expose-gc");
	const collect = runInNewContext("gc") as () => void;
	let stored = 0;
	const prices = new Prices({
		read: async () => stored,
		write: async (_, cents) => {
			stored = cents;
		},
	});
	const memoryAfter = async (rounds: number) => {
		for (let i = 0; i < rounds; i++) {
			await prices.change("sofa", i);
			await prices.show("sofa");
		}
		collect();
		return process.memoryUsage().heapUsed;
	};
	const before = await memoryAfter(2_000);
	const grown = (await memoryAfter(20_000)) - before;
	assert.ok(grown < 300_000, `after 20,000 changes of one price the server holds ${Math.round(grown / 1000)} kB more`);
});
