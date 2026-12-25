import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { CalmSpinner } from "./spinner.ts";

/** A load that starts and ends at these times, in ms. */
interface Load {
	from: number;
	to: number;
	fails?: boolean;
}

/** Plays the loads on a page of its own, one millisecond at a time, and writes down what happens when. */
async function play(t: TestContext, ...loads: Load[]): Promise<{ sign: string[]; answers: string[] }> {
	t.mock.timers.reset();
	t.mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"] });
	const sign: string[] = [];
	const answers: string[] = [];
	let now = 0;
	const spinner = new CalmSpinner({
		show: () => sign.push(`show ${now}`),
		hide: () => sign.push(`hide ${now}`),
	});
	const ends = new Map<Load, () => void>();
	const end = Math.max(...loads.map((load) => load.to)) + 1200;
	for (; now <= end; now++) {
		if (now > 0) t.mock.timers.tick(1);
		for (const load of loads) {
			if (load.to === now) ends.get(load)?.();
			if (load.from === now) {
				const { promise, resolve, reject } = Promise.withResolvers<string>();
				ends.set(load, () => (load.fails ? reject(new Error("503")) : resolve("seats")));
				spinner.watch(promise).then(
					(value) => answers.push(`${value} ${now}`),
					(error) => answers.push(`${Error.isError(error) ? error.message : error} ${now}`),
				);
			}
		}
		await new Promise((resolve) => setImmediate(resolve));
	}
	return { sign, answers };
}

/** Whether the sign came and went at these times, or up to 2 ms later. */
function assertSign(sign: readonly string[], expected: readonly string[], message?: string): void {
	const late = sign.map((entry, i) => {
		const [[what, at], [wanted, time]] = [entry.split(" "), (expected[i] ?? "").split(" ")];
		return what === wanted ? Number(at) - Number(time) : Number.NaN;
	});
	if (sign.length === expected.length && late.every((ms) => ms >= 0 && ms <= 2)) return;
	// Node refuses a message that is undefined.
	assert.deepEqual(sign, expected, ...(message === undefined ? [] : [message]));
}

test("a load of 299 ms gives its answer and never shows the sign", async (t) => {
	assert.deepEqual(await play(t, { from: 0, to: 299 }), { sign: [], answers: ["seats 299"] });
});

test("a load of 900 ms shows the sign after 300 ms and hides it at the end", async (t) => {
	assertSign((await play(t, { from: 0, to: 900 })).sign, ["show 300", "hide 900"]);
});

test("a load of 310 ms leaves the sign there for half a second", async (t) => {
	assertSign((await play(t, { from: 0, to: 310 })).sign, ["show 300", "hide 800"]);
});

test("the answer does not wait for the sign", async (t) => {
	assert.deepEqual((await play(t, { from: 0, to: 310 })).answers, ["seats 310"]);
});

test("an error reaches the caller at once, and the sign goes as usual", async (t) => {
	const slow = await play(t, { from: 0, to: 310, fails: true });
	assert.deepEqual(slow.answers, ["503 310"]);
	assertSign(slow.sign, ["show 300", "hide 800"]);
	assert.deepEqual(await play(t, { from: 0, to: 100, fails: true }), { sign: [], answers: ["503 100"] });
});

test("short loads that overlap or follow each other never show the sign", async (t) => {
	const overlap = await play(t, { from: 0, to: 200 }, { from: 150, to: 400 }, { from: 390, to: 600 });
	assert.deepEqual(overlap.sign, [], "none of the three took longer than 300 ms");
	const queue = await play(t, { from: 0, to: 200 }, { from: 200, to: 400 }, { from: 400, to: 600 });
	assert.deepEqual(queue.sign, [], "one after the other, 200 ms each");
});

test("two slow loads share one sign, and it stays until both are over", async (t) => {
	const first = await play(t, { from: 0, to: 900 }, { from: 100, to: 1400 });
	assert.deepEqual(first.answers, ["seats 900", "seats 1400"]);
	assertSign(first.sign, ["show 300", "hide 1400"]);
	const second = await play(t, { from: 0, to: 1400 }, { from: 100, to: 900 });
	assertSign(second.sign, ["show 300", "hide 1400"], "the second one was over first");
	const late = await play(t, { from: 0, to: 310 }, { from: 390, to: 700 });
	assertSign(late.sign, ["show 300", "hide 800"], "the sign had its half second at 800, and no load was open");
});

test("two slow loads that start in the same millisecond", async (t) => {
	const { sign } = await play(t, { from: 0, to: 900 }, { from: 0, to: 1400 });
	assertSign(sign, ["show 300", "hide 1400"], "one of them is still open at 900");
});

test("a load that starts while the sign is there keeps it, however short the load is", async (t) => {
	const later = await play(t, { from: 0, to: 310 }, { from: 700, to: 950 });
	assertSign(later.sign, ["show 300", "hide 950"]);
	const inside = await play(t, { from: 0, to: 310 }, { from: 400, to: 500 });
	assertSign(inside.sign, ["show 300", "hide 800"]);
});

test("after a hide everything starts again from the beginning", async (t) => {
	const { sign } = await play(t, { from: 0, to: 310 }, { from: 850, to: 1000 }, { from: 1100, to: 1410 }, { from: 2000, to: 2800 });
	assertSign(sign, ["show 300", "hide 800", "show 1400", "hide 1900", "show 2300", "hide 2800"]);
});
