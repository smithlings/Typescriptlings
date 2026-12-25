// Wrong: a web page that calls itself image/jpeg is a photo
// Caught by: the bytes say what it is, not the sender
import { randomUUID } from "node:crypto";
import { readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png" };

/** Stores the photo in the folder and returns its id. */
async function receive(body: AsyncIterable<Uint8Array>, folder: string, maxBytes: number, claim?: string): Promise<string> {
	let size = 0;
	async function* checked(): AsyncGenerator<Uint8Array> {
		for await (const piece of body) {
			size += piece.length;
			if (size > maxBytes) throw new HTTPException(413, { message: "the photo is too large" });
			yield piece;
		}
	}
	const id = randomUUID();
	const partial = join(folder, `${id}.partial`);
	try {
		await writeFile(partial, checked());
		const ending = Object.keys(TYPES).find((ending) => TYPES[ending] === claim);
		if (ending === undefined) throw new HTTPException(415, { message: "send a JPEG or a PNG" });
		await rename(partial, join(folder, id + ending));
	} catch (err) {
		await rm(partial, { force: true });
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
		return c.json({ id: await receive(body, folder, maxBytes, c.req.header("Content-Type")) }, 201);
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
