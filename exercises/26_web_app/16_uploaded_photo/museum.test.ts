import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs, { type PathLike } from "node:fs";
import { mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { promisify } from "node:util";
import { createApp } from "./museum.ts";

const KB = 1024;
const MAX = 1024 * KB;
const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** A file of this size that begins with these bytes. */
const fileOf = (start: number[], size: number): Uint8Array<ArrayBuffer> => {
	const bytes = new Uint8Array(size).map((_, i) => i % 251);
	bytes.set(start.slice(0, size));
	return bytes;
};

async function museum(t: TestContext) {
	const root = await mkdtemp(join(tmpdir(), "museum-"));
	const [folder, temporary] = [join(root, "photos"), join(root, "tmp")];
	await mkdir(folder);
	await mkdir(temporary);
	// os.tmpdir() reads these each time it is called, so a file that is left there is seen as well.
	const saved = { TMPDIR: process.env.TMPDIR, TMP: process.env.TMP, TEMP: process.env.TEMP };
	Object.assign(process.env, { TMPDIR: temporary, TMP: temporary, TEMP: temporary });
	t.after(async () => {
		for (const [name, value] of Object.entries(saved)) {
			if (value === undefined) delete process.env[name];
			else process.env[name] = value;
		}
		await rm(root, { recursive: true, force: true });
	});
	// Hono prints each error that no handler takes. Here it goes into the message of the test.
	let printed: unknown;
	t.mock.method(console, "error", (err: unknown) => {
		printed = err;
	});

	const app = createApp(folder, MAX);
	const list = async (): Promise<string[]> => (await app.request("/photos")).json() as Promise<string[]>;
	/** The status, or what happened when there is none. */
	const send = async (body: Uint8Array<ArrayBuffer> | ReadableStream<Uint8Array>, claim?: string) => {
		const answer = Promise.resolve(
			app.request("/photos", {
				method: "POST",
				body,
				duplex: "half",
				headers: claim === undefined ? {} : { "Content-Type": claim },
			} as RequestInit),
		).then(
			async (res) => ({
				status: res.status === 500 ? `500 after ${String(printed)}` : res.status,
				id: res.status === 201 ? ((await res.json()) as { id: string }).id : "",
			}),
			(err: unknown) => ({ status: `an error, ${String(err)}`, id: "" }),
		);
		const late = Promise.withResolvers<{ status: string; id: string }>();
		const timer = setTimeout(() => late.resolve({ status: "no answer for 20 seconds", id: "" }), 20_000);
		return Promise.race([answer, late.promise]).finally(() => clearTimeout(timer));
	};
	/** Every file below the folder and the system's temporary folder. */
	const filesNow = async (): Promise<string[]> =>
		(await readdir(root, { recursive: true, withFileTypes: true })).filter((entry) => entry.isFile()).map((entry) => entry.name);
	/** The same, once they are gone or two seconds later. A server may answer first and tidy up then. */
	const files = async (): Promise<string[]> => {
		for (let i = 0; i < 100 && (await filesNow()).length > 0; i++) await sleep(20);
		return filesNow();
	};
	return { app, list, send, files };
}

/** A sender that gives one piece whenever the server asks. `before` runs ahead of each. It ends after the last, or breaks off. */
function sender(pieces: Iterable<Uint8Array>, { before = async (): Promise<void> => undefined, breaksOff = false } = {}) {
	const iterator = pieces[Symbol.iterator]();
	return new ReadableStream<Uint8Array>(
		{
			async pull(controller) {
				await before();
				const next = iterator.next();
				if (!next.done) controller.enqueue(next.value);
				else if (breaksOff) controller.error(new Error("the sender has left"));
				else controller.close();
			},
		},
		{ highWaterMark: 0 },
	);
}

function* cut(bytes: Uint8Array, size: number): Generator<Uint8Array> {
	for (let i = 0; i < bytes.length; i += size) yield bytes.slice(i, i + size);
}

test("a photo is stored and shown", async (t) => {
	const { app, list, send } = await museum(t);
	for (const [type, start] of [
		["image/jpeg", JPEG],
		["image/png", PNG],
	] as const) {
		const photo = fileOf([...start], 300 * KB);
		const { status, id } = await send(sender(cut(photo, 7000)), type);
		assert.equal(status, 201, `a photo with the type ${type}`);
		const shown = await app.request(`/photos/${id}`);
		assert.equal(shown.headers.get("Content-Type"), type);
		assert.ok(Buffer.from(await shown.arrayBuffer()).equals(photo), `the ${type} came back with other bytes`);
		assert.ok((await list()).includes(id), "the photo is not in the list");
	}
});

test("a sender that does not stop is stopped", async (t) => {
	const { send, files } = await museum(t);
	let sent = 0;
	function* endless(): Generator<Uint8Array> {
		// Not quite endless, so that a server that reads it all has an end too.
		for (; sent < 12 * MAX; sent += 64 * KB) yield fileOf(sent === 0 ? JPEG : [], 64 * KB);
	}
	const { status } = await send(sender(endless()), "image/jpeg");
	assert.equal(status, 413);
	assert.ok(sent <= 2 * MAX, `a photo may have ${MAX / KB} KB, and the server read ${sent / KB} KB before it said no`);
	assert.deepEqual(await files(), [], "the photo was refused, and this is still on the disk");
});

test("the limit is exact", async (t) => {
	const { list, send, files } = await museum(t);
	assert.equal((await send(sender(cut(fileOf(PNG, MAX + 1), 64 * KB)), "image/png")).status, 413, "one byte more than allowed");
	assert.deepEqual(await files(), [], "the photo was refused, and this is still on the disk");
	assert.equal((await send(sender(cut(fileOf(PNG, MAX), 64 * KB)), "image/png")).status, 201, "exactly as much as allowed");
	assert.equal((await list()).length, 1);
});

test("the bytes say what it is, not the sender", async (t) => {
	const { app, send, files } = await museum(t);
	const page = new TextEncoder().encode("<html><script>alert('hello')</script></html>");
	const refused: [what: string, bytes: Uint8Array<ArrayBuffer>][] = [
		["a web page", page],
		["a file that begins like a PNG, but only for 4 bytes", fileOf(PNG.slice(0, 4), 5000)],
		["a file with the bytes of a JPEG after the first one", fileOf([0, ...JPEG], 5000)],
		["the first 2 bytes of a JPEG", fileOf(JPEG, 2)],
		["an empty file", new Uint8Array(0)],
	];
	for (const [what, bytes] of refused) {
		assert.equal((await send(bytes, "image/jpeg")).status, 415, `${what}, sent as image/jpeg`);
		assert.deepEqual(await files(), [], `${what} was refused, and this is still on the disk`);
	}
	for (const [type, start] of [
		["image/png", PNG],
		["image/jpeg", JPEG],
	] as const) {
		for (const claim of ["image/jpeg", "image/png", "text/html", undefined]) {
			const { status, id } = await send(fileOf([...start], 5000), claim);
			assert.equal(status, 201, `an ${type}, sent as ${claim}`);
			assert.equal((await app.request(`/photos/${id}`)).headers.get("Content-Type"), type, `an ${type}, sent as ${claim}, is shown as`);
		}
	}
});

test("a photo that arrives byte by byte is a photo", async (t) => {
	const { app, send } = await museum(t);
	for (const [type, start] of [
		["image/png", PNG],
		["image/jpeg", JPEG],
	] as const) {
		const photo = fileOf([...start], 20);
		const { status, id } = await send(sender(cut(photo, 1)), type);
		assert.equal(status, 201, `an ${type} in pieces of one byte`);
		const shown = await app.request(`/photos/${id}`);
		assert.deepEqual([...new Uint8Array(await shown.arrayBuffer())], [...photo], `the ${type} came back with other bytes`);
	}
});

test("a sender who leaves in the middle leaves nothing behind", async (t) => {
	const { list, send, files } = await museum(t);
	for (const pieces of [0, 1, 3, 10]) {
		const { status } = await send(sender(cut(fileOf(JPEG, pieces * 64 * KB), 64 * KB), { breaksOff: true }), "image/jpeg");
		const when = `the sender left after ${pieces * 64} KB`;
		assert.notEqual(status, 201, when);
		assert.notEqual(status, "no answer for 20 seconds", when);
		assert.deepEqual(await list(), [], `${when}, and the screen shows`);
		assert.deepEqual(await files(), [], `${when}, and this is still on the disk`);
	}
	assert.equal((await send(fileOf(JPEG, 5000), "image/jpeg")).status, 201, "the next sender");
	assert.equal((await files()).length, 1, "four senders left and one sent a photo, so there should be one file");
});

test("the screen never shows half a photo", async (t) => {
	const { list, send } = await museum(t);
	const seen: number[] = [];
	const before = async (): Promise<void> => void seen.push((await list()).length);
	const { status } = await send(sender(cut(fileOf(JPEG, 640 * KB), 64 * KB), { before }), "image/jpeg");
	assert.equal(status, 201);
	assert.equal(Math.max(...seen), 0, "the photo was still on its way, and the list had it already");
	assert.equal((await list()).length, 1, "the photo has arrived, and the list has");
});

/** Calls `look` whenever a file has been opened for writing, or begun by a copy, and nothing is in it yet. */
function slowDisk(t: TestContext, look: () => Promise<void>): void {
	const { copyFile, open, writeFile } = fs.promises;
	const openWithCallback = fs.open;
	/** Makes the empty file as the real call does, but looks before the real call fills it. */
	const begin = async (path: PathLike, flag: string): Promise<void> => {
		await (await open(path, flag)).close();
		await look();
	};
	t.mock.method(fs.promises, "copyFile", async (from: PathLike, to: PathLike, mode = 0) => {
		await begin(to, mode & fs.constants.COPYFILE_EXCL ? "wx" : "w");
		await copyFile(from, to, mode & ~fs.constants.COPYFILE_EXCL);
	});
	t.mock.method(fs.promises, "writeFile", async (...[file, data, options]: Parameters<typeof writeFile>) => {
		if (typeof file !== "string" && !(file instanceof URL)) return writeFile(file, data, options);
		const given = typeof options === "string" ? { encoding: options } : (options ?? {});
		const flag = String(given.flag ?? "w");
		await begin(file, flag);
		await writeFile(file, data, { ...given, flag: flag.replace("x", "") });
	});
	t.mock.method(fs.promises, "open", async (...args: Parameters<typeof open>) => {
		const handle = await open(...args);
		await look();
		return handle;
	});
	// createWriteStream opens its file with this one.
	t.mock.method(fs, "open", (...args: unknown[]) => {
		const done = args.pop() as (...result: unknown[]) => void;
		Reflect.apply(openWithCallback, fs, [...args, (...result: unknown[]) => void look().then(() => done(...result))]);
	});
	syncBuiltinESMExports();
	t.after(() => {
		t.mock.restoreAll();
		syncBuiltinESMExports();
	});
}

test("the list never has a photo that is still being written to the disk", async (t) => {
	const { app, list, send } = await museum(t);
	const photo = fileOf(JPEG, 300 * KB);
	const halves: string[] = [];
	slowDisk(t, async () => {
		for (const id of await list()) {
			const { byteLength } = await (await app.request(`/photos/${id}`)).arrayBuffer();
			if (byteLength < photo.length) halves.push(`${byteLength} of ${photo.length} bytes`);
		}
	});
	const { status } = await send(sender(cut(photo, 64 * KB)), "image/jpeg");
	assert.deepEqual(halves, [], "the photo was still being written to the disk, and GET /photos had it already, with");
	assert.equal(status, 201);
});

test("two senders at the same moment do not disturb each other", async (t) => {
	const { app, send, files } = await museum(t);
	const slow = fileOf(JPEG, 640 * KB);
	const others: unknown[] = [];
	let asked = 0;
	// The slow sender sends one piece, and the next one only when the others have their answers.
	const before = async (): Promise<void> => {
		if (++asked !== 2) return;
		others.push((await send(new TextEncoder().encode("<html></html>"), "image/png")).status);
		others.push((await send(fileOf(PNG, 640 * KB), "image/png")).status);
	};
	const { status, id } = await send(sender(cut(slow, 64 * KB), { before }), "image/jpeg");
	const what = "while a slow photo was on its way, a web page and another photo came";
	assert.deepEqual(others, [415, 201], `${what}, and these are their answers`);
	assert.equal(status, 201, `${what}, and this is the answer to the slow one`);
	const shown = await app.request(`/photos/${id}`);
	assert.ok(Buffer.from(await shown.arrayBuffer()).equals(slow), `${what}, and the slow one came back with other bytes`);
	assert.equal((await files()).length, 2, `${what}: files on the disk`);
});

/** Runs in a process of its own that may not write a file of more than 32 or 64 KB, as if the disk were full. */
const FULL_DISK = `
	import fs from "node:fs";
	import { syncBuiltinESMExports } from "node:module";
	console.error = () => {};
	const [url, folder] = process.argv.slice(1);
	const list = async () => (await app.request("/photos")).json();
	// The last moment before a half-written file goes away.
	let shown = [];
	for (const name of ["rm", "unlink"]) {
		const real = fs.promises[name];
		fs.promises[name] = async (...args) => { shown.push(...(await list())); return real(...args); };
	}
	syncBuiltinESMExports();
	const { createApp } = await import(url);
	const app = createApp(folder, 1024 * 1024);
	const photo = new Uint8Array(500 * 1024);
	photo.set([0xff, 0xd8, 0xff]);
	const res = await app.request("/photos", { method: "POST", body: photo, headers: { "Content-Type": "image/jpeg" } });
	shown.push(...(await list()));
	const count = () => fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).length;
	for (let i = 0; i < 100 && count() > 0; i++) await new Promise((resolve) => setTimeout(resolve, 20));
	const left = count();
	console.log(JSON.stringify({ success: res.ok, shown: shown.length, left }));
`;

const noLimits = process.platform === "win32" && "Windows has no ulimit, which stands for the full disk here";
test("a full disk leaves nothing behind", { skip: noLimits }, async (t) => {
	const folder = await mkdtemp(join(tmpdir(), "museum-full-"));
	t.after(() => rm(folder, { recursive: true, force: true }));
	const program = [process.execPath, "--input-type=module", "-e", FULL_DISK, new URL("./museum.ts", import.meta.url).href, folder];
	const { stdout } = await promisify(execFile)("sh", ["-c", 'ulimit -f 64; exec "$@"', "sh", ...program], { timeout: 30_000 });
	const { success, shown, left } = JSON.parse(stdout.trim().split("\n").at(-1) ?? "") as { success: boolean; shown: number; left: number };
	assert.equal(success, false, "the disk took only a part of the photo, and the sender heard that all went well");
	assert.equal(left, 0, "the disk was full, and what is left of the photo is still on it");
	assert.equal(shown, 0, "the disk was full, and for a moment the list had a photo that was not complete");
});
