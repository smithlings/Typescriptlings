// Sound: bodyLimit of Hono counts while it reads, and the photo stays in memory until it is complete. Less code, and good enough while photos are small and few people send them at once
import { randomUUID } from "node:crypto";
import { readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { HTTPException } from "hono/http-exception";

const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png" };
const SIGNATURES: [ending: string, bytes: number[]][] = [
	[".jpg", [0xff, 0xd8, 0xff]],
	[".png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
];

/** Stores the photo in the folder and returns its id. */
async function receive(photo: Uint8Array, folder: string): Promise<string> {
	const ending = SIGNATURES.find(([, bytes]) => bytes.every((byte, i) => photo[i] === byte))?.[0];
	if (ending === undefined) throw new HTTPException(415, { message: "send a JPEG or a PNG" });
	const id = randomUUID();
	const partial = join(folder, `${id}.partial`);
	try {
		await writeFile(partial, photo);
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
	app.post("/photos", bodyLimit({ maxSize: maxBytes }), async (c) => {
		const photo = new Uint8Array(await c.req.arrayBuffer());
		return c.json({ id: await receive(photo, folder) }, 201);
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
