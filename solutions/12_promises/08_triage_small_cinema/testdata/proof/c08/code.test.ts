import assert from "node:assert/strict";
import { test } from "node:test";
import { posterWall } from "./code.ts";

test("right when addressOf does not use this", async () => {
	const posters = { addressOf: async (film: string) => `/posters/${film}.jpg` };
	assert.deepEqual(await posterWall(posters, ["m1", "m2"]), ["/posters/m1.jpg", "/posters/m2.jpg"]);
});

test("rejects when addressOf reads a field of its object", async () => {
	class Posters {
		readonly #base = "/posters";
		async addressOf(film: string): Promise<string> {
			return `${this.#base}/${film}.jpg`;
		}
	}
	await assert.rejects(posterWall(new Posters(), ["m1"]), TypeError);
});
