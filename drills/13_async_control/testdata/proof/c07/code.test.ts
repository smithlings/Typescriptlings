import assert from "node:assert/strict";
import { test } from "node:test";
import { housePage } from "./code.ts";

test("both requests are open at the same time", async () => {
	const photos = Promise.withResolvers<string[]>();
	const started: string[] = [];
	const page = housePage((kind) => {
		started.push(kind);
		return kind === "photos" ? photos.promise : Promise.resolve([]);
	}, "h1");
	assert.deepEqual(started, ["photos", "schools"]);
	photos.resolve(["a", "b"]);
	assert.equal(await page, "2 photos, schools nearby: none found");
});
