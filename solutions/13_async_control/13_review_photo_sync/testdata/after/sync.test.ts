import assert from "node:assert/strict";
import { test } from "node:test";
import { type Gallery, PhotoSync } from "./sync.ts";

const never = new AbortController().signal;
const folder = (...photos: string[]) => ({ newPhotos: async () => photos });

/** A gallery that refuses the photos whose name starts with "bad". */
function gallery() {
	const photos: string[] = [];
	const upload: Gallery["upload"] = async (photo) => {
		if (photo.startsWith("bad")) throw new Error("the gallery refused the photo");
		photos.push(photo);
	};
	return { photos, upload };
}

test("new photos are uploaded, and a bad one is reported", async () => {
	const web = gallery();
	const report = await new PhotoSync(folder("a.jpg", "bad.jpg", "c.jpg"), web).run(never);
	assert.deepEqual(report, { uploaded: 2, failed: ["bad.jpg"] });
	assert.deepEqual(web.photos, ["a.jpg", "c.jpg"]);
});

test("a second call during an upload does nothing", async () => {
	const started = Promise.withResolvers<void>();
	const finish = Promise.withResolvers<void>();
	const upload = async (): Promise<void> => {
		started.resolve();
		await finish.promise;
	};
	const sync = new PhotoSync(folder("a.jpg"), { upload });
	const first = sync.run(never);
	await started.promise;
	assert.equal(sync.busy, true);
	assert.equal(await sync.run(never), undefined);
	finish.resolve();
	assert.deepEqual(await first, { uploaded: 1, failed: [] });
	assert.equal(sync.busy, false);
});

test("the wheel does not turn when there is nothing new", async () => {
	const sync = new PhotoSync(folder(), gallery());
	const run = sync.run(never);
	await Promise.resolve();
	assert.equal(sync.busy, false);
	assert.deepEqual(await run, { uploaded: 0, failed: [] });
});

test("four photos are uploaded at the same time", async () => {
	let running = 0;
	let most = 0;
	const upload = async (): Promise<void> => {
		most = Math.max(most, ++running);
		await new Promise((resolve) => setImmediate(resolve));
		running--;
	};
	const photos = Array.from({ length: 10 }, (_, i) => `${i}.jpg`);
	assert.deepEqual(await new PhotoSync(folder(...photos), { upload }).run(never), { uploaded: 10, failed: [] });
	assert.equal(most, 4);
});
