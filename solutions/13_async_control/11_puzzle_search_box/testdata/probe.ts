// Checks from the second attack on this exercise. Run them with node --test on this file.
// Proposed tests. Each names the attack that it catches.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SearchBox, type Seed, type View } from "../search.ts";

const settle = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));
function shop() {
	const answers: PromiseWithResolvers<Seed[]>[] = [];
	const page: string[] = [];
	const ask = (): Promise<Seed[]> => {
		const p = Promise.withResolvers<Seed[]>();
		answers.push(p);
		return p.promise;
	};
	const box = new SearchBox(ask, (v: View) => page.push(v.state === "empty" ? "empty" : `${v.text} ${v.state}`));
	return { box, page, answers };
}
test("probe: an older answer that comes first is not shown either (shows_an_older_answer_meanwhile)", async () => {
	const { box, page, answers } = shop();
	box.type("k");
	box.type("le");
	answers[0]?.resolve([]);
	await settle();
	assert.deepEqual(page, []);
	answers[1]?.resolve([]);
	await settle();
	assert.deepEqual(page, ["le found"]);
});
test("probe: a last request that ran out of time is shown as failed (hides_every_abort_error)", async () => {
	const { box, page, answers } = shop();
	box.type("k");
	answers[0]?.reject(new DOMException("signal timed out", "TimeoutError"));
	await settle();
	assert.deepEqual(page, ["k failed"]);
});
test("probe: two boxes do not disturb each other (one_counter_for_all_boxes)", async () => {
	const one = shop(),
		two = shop();
	one.box.type("k");
	two.box.type("l");
	one.answers[0]?.resolve([]);
	two.answers[0]?.resolve([]);
	await settle();
	assert.deepEqual([one.page, two.page], [["k found"], ["l found"]]);
});
