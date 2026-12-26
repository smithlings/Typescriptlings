import assert from "node:assert/strict";
import { test } from "node:test";
import { type Gallery, PhotoSync } from "../after/sync.ts";
import { PhotoSync as PhotoSyncBefore } from "../before/sync.ts";

const never = new AbortController().signal;
const turn = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

/** Uploads stay open until the test lets one finish. An abort rejects them, as the interface says. */
function gallery() {
	const open = new Map<string, () => void>();
	const uploads: string[] = [];
	const upload: Gallery["upload"] = (photo, signal) => {
		const { promise, resolve, reject } = Promise.withResolvers<void>();
		uploads.push(photo);
		open.set(photo, resolve);
		if (signal.aborted) reject(signal.reason);
		signal.addEventListener("abort", () => reject(signal.reason), { once: true });
		return promise;
	};
	return { open, uploads, upload };
}

for (const [name, Sync, want] of [
	["before", PhotoSyncBefore, ["a.jpg"]],
	["after", PhotoSync, ["a.jpg", "a.jpg"]],
] as const) {
	test(`${name}: a memory card goes in while the first call still reads the folder`, async () => {
		const listed = Promise.withResolvers<string[]>();
		const web = gallery();
		const sync = new Sync({ newPhotos: () => listed.promise }, web);
		void sync.run(never);
		void sync.run(never);
		listed.resolve(["a.jpg"]);
		await turn();
		assert.deepEqual(web.uploads, want);
	});
}

/** 800 photos, each of which takes 3 seconds. The clock belongs to the test. */
async function wedding(t: import("node:test").TestContext, Sync: typeof PhotoSync | typeof PhotoSyncBefore, count: number) {
	let now = 0;
	const limits: { at: number; controller: AbortController }[] = [];
	t.mock.method(AbortSignal, "timeout", (ms: number) => {
		const controller = new AbortController();
		limits.push({ at: now + ms, controller });
		return controller.signal;
	});
	const running = new Set<{ at: number; done: () => void }>();
	const upload: Gallery["upload"] = (_photo, signal) =>
		new Promise((resolve, reject) => {
			if (signal.aborted) return reject(signal.reason);
			running.add({ at: now + 3_000, done: resolve });
			signal.addEventListener("abort", () => reject(signal.reason), { once: true });
		});
	const result = new Sync({ newPhotos: async () => Array.from({ length: count }, (_, i) => `${i}.jpg`) }, { upload }).run(never);
	let over = false;
	void result.then(() => {
		over = true;
	});
	for (await turn(); !over; await turn()) {
		now += 3_000;
		for (const upload of running) if (upload.at <= now && running.delete(upload)) upload.done();
		await turn();
		for (const limit of limits) if (limit.at <= now) limit.controller.abort(new DOMException("too slow", "TimeoutError"));
	}
	return { report: await result, seconds: now / 1000 };
}

test("before: every photo has a minute of its own, and 800 of them arrive in 40 minutes", async (t) => {
	const { report, seconds } = await wedding(t, PhotoSyncBefore, 800);
	assert.deepEqual([report?.uploaded, report?.failed.length, seconds], [800, 0, 2400]);
});

test("after: all photos share one minute, and 720 of 800 fail", async (t) => {
	const { report, seconds } = await wedding(t, PhotoSync, 800);
	assert.deepEqual([report?.uploaded, report?.failed.length, seconds], [80, 720, 60]);
});

test("Cancel rejected before, and now it gives a report in which the rest has failed", async () => {
	const photos = Array.from({ length: 10 }, (_, i) => `${i}.jpg`);
	for (const [Sync, want] of [
		[PhotoSyncBefore, "cancelled"],
		[PhotoSync, { uploaded: 1, failed: 9 }],
	] as const) {
		const web = gallery();
		const cancel = new AbortController();
		const run = new Sync({ newPhotos: async () => photos }, web).run(cancel.signal);
		await turn();
		web.open.get("0.jpg")?.();
		await turn();
		cancel.abort("cancelled");
		const end = await run.then(
			(report) => ({ uploaded: report?.uploaded, failed: report?.failed.length }),
			(reason: unknown) => reason,
		);
		assert.deepEqual(end, want);
	}
});

test("four loops over one iterator take every photo once, and no count is lost", async () => {
	const photos = Array.from({ length: 101 }, (_, i) => `${i}.jpg`);
	const uploads: string[] = [];
	const upload = async (photo: string): Promise<void> => {
		uploads.push(photo);
		for (let i = 0; i < Number.parseInt(photo, 10) % 5; i++) await turn();
	};
	const report = await new PhotoSync({ newPhotos: async () => photos }, { upload }).run(never);
	assert.deepEqual(uploads.toSorted(), photos.toSorted());
	assert.equal(report?.uploaded, 101);
});

test("a folder that cannot be read leaves the sync ready for the next call", async () => {
	let reads = 0;
	const newPhotos = async (): Promise<string[]> => {
		if (++reads === 1) throw new Error("the card was pulled out");
		return [];
	};
	const sync = new PhotoSync({ newPhotos }, { upload: async () => {} });
	await assert.rejects(sync.run(never), /pulled out/);
	assert.deepEqual(await sync.run(never), { uploaded: 0, failed: [] });
});
