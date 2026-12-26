import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { createPlayer } from "./code.ts";

test("the title of the second song with the words of the first", async () => {
	const waiting = new Map<string, PromiseWithResolvers<string>>();
	const shown: string[] = [];
	const player = createPlayer((id) => {
		const w = Promise.withResolvers<string>();
		waiting.set(id, w);
		return w.promise;
	}, (text) => shown.push(text));
	void player.play({ id: "1", title: "Harbour" });
	void player.play({ id: "2", title: "Winter" });
	waiting.get("1")!.resolve("words of Harbour");
	await setImmediate();
	assert.deepEqual(shown, ["Winter\nwords of Harbour"]);
});
