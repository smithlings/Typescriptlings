// Wrong: after one refusal it removes every unfinished file, also those of the other senders
// Caught by: two senders at the same moment do not disturb each other
import { randomUUID } from "node:crypto";
import { readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png" };
const SIGNATURES: [ending: string, bytes: number[]][] = [
	[".jpg", [0xff, 0xd8, 0xff]],
	[".png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
];
const LONGEST = 8;

/** Stores the photo in the folder and returns its id. */
async function receive(body: AsyncIterable<Uint8Array>, folder: string, maxBytes: number): Promise<string> {
	let size = 0;
	let start: number[] = [];
	async function* checked(): AsyncGenerator<Uint8Array> {
		for await (const piece of body) {
			size += piece.length;
			if (size > maxBytes) throw new HTTPException(413, { message: "the photo is too large" });
			if (start.length < LONGEST) start = [...start, ...piece.subarray(0, LONGEST - start.length)];
			yield piece;
		}
	}
	const id = randomUUID();
	const partial = join(folder, `${id}.partial`);
	try {
		await writeFile(partial, checked());
		const ending = SIGNATURES.find(([, bytes]) => bytes.every((byte, i) => start[i] === byte))?.[0];
		if (ending === undefined) throw new HTTPException(415, { message: "send a JPEG or a PNG" });
		await rename(partial, join(folder, id + ending));
	} catch (err) {
		for (const name of await readdir(folder)) if (name.endsWith(".partial")) await rm(join(folder, name), { force: true });
		throw err;
	}
	return id;
}

/** The names of the photos in the folder, such as "<id>.jpg". */
async function photos(folder: string): Promise<string[]> {
	return (await readdir(folder)).filter((name) => /^[0-9a-f-]{36}\.(jpg|png)$/.test(name));
}

/** The folder is there, and only this app uses it. */
export function createApp(folder: string, maxBytes: number): Hono {
	const app = new Hono();
	app.post("/photos", async (c) => {
		const body = c.req.raw.body ?? new Blob([]).stream();
		return c.json({ id: await receive(body, folder, maxBytes) }, 201);
	});
	app.get("/photos", async (c) => c.json((await photos(folder)).map((name) => name.slice(0, 36))));
	app.get("/photos/:id", async (c) => {
		const name = (await photos(folder)).find((name) => name.slice(0, 36) === c.req.param("id"));
		if (name === undefined) return c.notFound();
		return c.body(await readFile(join(folder, name)), 200, {
			"Content-Type": TYPES[extname(name)] ?? "",
			// The browser shall not look for a type of its own.
			"X-Content-Type-Options": "nosniff",
		});
	});
	return app;
}
