import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { SlopeMaps } from "./maps.ts";

interface Attempt {
	area: string;
	signal: AbortSignal;
	finish(map: string): void;
	fail(err: Error): void;
}

/** Someone who draws, and is finished when the test says so. Stops only when the test says so, too. */
class Drawer {
	readonly attempts: Attempt[] = [];
	readonly draw = (area: string, signal: AbortSignal): Promise<string> => {
		const { promise, resolve, reject } = Promise.withResolvers<string>();
		this.attempts.push({ area, signal, finish: resolve, fail: reject });
		return promise;
	};

	attempt(number: number): Attempt {
		const attempt = this.attempts[number - 1];
		assert.ok(attempt, `expected ${number} drawings by now, got ${this.attempts.length}`);
		return attempt;
	}
}

class Phone {
	readonly #away = new AbortController();
	readonly #answer: Promise<string>;
	constructor(maps: SlopeMaps, area: string) {
		this.#answer = maps.get(area, this.#away.signal).then(
			(map) => `got ${map}`,
			(err: unknown) => `failed: ${err instanceof Error ? err.message : String(err)}`,
		);
	}

	putAway(reason: string): void {
		this.#away.abort(new Error(reason));
	}

	/** What the phone has by now, after everything that can move has moved. */
	async shows(): Promise<string> {
		await settle();
		return Promise.race([this.#answer, Promise.resolve().then(() => "still waiting")]);
	}
}

async function settle(): Promise<void> {
	for (let i = 0; i < 20; i++) await turn();
}

test("a finished map is kept", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const first = new Phone(maps, "north");
	await settle();
	drawer.attempt(1).finish("map 1");
	assert.equal(await first.shows(), "got map 1");
	assert.equal(await new Phone(maps, "north").shows(), "got map 1");
	assert.equal(drawer.attempts.length, 1, "drawings of one map");
});

test("a phone that goes away with its map does not take it from the others", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const first = new Phone(maps, "north");
	await settle();
	drawer.attempt(1).finish("map 1");
	assert.equal(await first.shows(), "got map 1");
	first.putAway("back in the pocket");
	const next = new Phone(maps, "north");
	await settle();
	assert.equal(drawer.attempts.length, 1, "the map was finished, and then the phone that had it was put away: drawings of one map");
	assert.equal(await next.shows(), "got map 1");
});

test("a hundred phones at once need one drawing", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const phones = Array.from({ length: 100 }, () => new Phone(maps, "north"));
	await settle();
	const late = new Phone(maps, "north");
	await settle();
	assert.equal(drawer.attempts.length, 1, `101 phones want one map, and it is drawn ${drawer.attempts.length} times`);
	drawer.attempt(1).finish("map 1");
	for (const phone of [...phones, late]) assert.equal(await phone.shows(), "got map 1");
});

for (const [who, leaver] of [
	["first", 0],
	["last", 2],
] as const) {
	test(`the ${who} of three phones is put away, and the others get their map`, async () => {
		const drawer = new Drawer();
		const maps = new SlopeMaps(drawer.draw);
		const phones = [new Phone(maps, "north"), new Phone(maps, "north"), new Phone(maps, "north")];
		await settle();
		phones[leaver]?.putAway("back in the pocket");
		assert.equal(
			await phones[leaver]?.shows(),
			"failed: back in the pocket",
			"the phone that was put away, while the map is still being drawn",
		);
		assert.equal(drawer.attempt(1).signal.aborted, false, "two phones still wait, and the drawing was stopped");
		drawer.attempt(1).finish("map 1");
		for (const phone of phones.toSpliced(leaver, 1)) assert.equal(await phone.shows(), "got map 1", "a phone that stayed");
		assert.equal(drawer.attempts.length, 1, "drawings of one map");
	});
}

test("the drawing stops when the last phone has gone", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const phones = [new Phone(maps, "north"), new Phone(maps, "north")];
	await settle();
	for (const phone of phones) phone.putAway("back in the pocket");
	for (const phone of phones) assert.equal(await phone.shows(), "failed: back in the pocket");
	const { signal, fail } = drawer.attempt(1);
	assert.equal(signal.aborted, true, "nobody waits for the map any more, and it is still being drawn");
	fail(new Error("stopped"));
	await settle();
});

test("whoever comes after everybody has left gets a map", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const gone = new Phone(maps, "north");
	await settle();
	gone.putAway("back in the pocket");
	await settle();
	const next = new Phone(maps, "north");
	await settle();
	drawer.attempt(2).finish("map 2");
	drawer.attempt(1).fail(new Error("stopped"));
	assert.equal(await next.shows(), "got map 2");
});

test("a stopped drawing that ends late does not disturb the new one", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const gone = new Phone(maps, "north");
	await settle();
	gone.putAway("back in the pocket");
	await settle();
	const next = new Phone(maps, "north");
	await settle();
	drawer.attempt(1).fail(new Error("stopped"));
	await settle();
	const another = new Phone(maps, "north");
	await settle();
	assert.equal(drawer.attempts.length, 2, "the first drawing was stopped, the second is under way, and one more phone asks: drawings");
	drawer.attempt(2).finish("map 2");
	assert.deepEqual([await next.shows(), await another.shows()], ["got map 2", "got map 2"]);
});

test("a drawing that fails is not kept", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const phones = [new Phone(maps, "north"), new Phone(maps, "north")];
	await settle();
	drawer.attempt(1).fail(new Error("out of ink"));
	for (const phone of phones) assert.equal(await phone.shows(), "failed: out of ink");
	const next = new Phone(maps, "north");
	await settle();
	drawer.attempt(2).finish("map 2");
	assert.equal(await next.shows(), "got map 2");
});

test("a drawing that fails costs no other area its map", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const south = new Phone(maps, "south");
	await settle();
	drawer.attempt(1).finish("south map");
	assert.equal(await south.shows(), "got south map");
	const north = new Phone(maps, "north");
	await settle();
	drawer.attempt(2).fail(new Error("out of ink"));
	assert.equal(await north.shows(), "failed: out of ink");
	assert.equal(await new Phone(maps, "south").shows(), "got south map", "the map of the south was finished before");
	assert.equal(drawer.attempts.length, 2, "drawings: one of the south, and one of the north that failed");
});

test("two areas are two maps", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const north = new Phone(maps, "north");
	const south = new Phone(maps, "south");
	await settle();
	assert.deepEqual(
		drawer.attempts.map(({ area }) => area),
		["north", "south"],
	);
	drawer.attempt(2).finish("south map");
	assert.equal(await south.shows(), "got south map");
	assert.equal(await north.shows(), "still waiting");
	north.putAway("back in the pocket");
	assert.equal(await north.shows(), "failed: back in the pocket");
});

test("a phone that gave up before it asked", async () => {
	const drawer = new Drawer();
	const maps = new SlopeMaps(drawer.draw);
	const gone = AbortSignal.abort(new Error("back in the pocket"));
	await assert.rejects(maps.get("north", gone), /back in the pocket/);
	assert.equal(drawer.attempts.length, 0, "nobody waits for a map, and one is drawn");
});
