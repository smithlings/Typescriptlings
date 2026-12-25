// Sound: a Transform refuses the file at the first byte that shows it, and what is not complete lies in a folder of its own, where the list does not look
import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, readdir, readFile, rename, rm } from "node:fs/promises";
import { extname, join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream } from "node:stream/web";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png" };
const SIGNATURES: [ending: string, bytes: number[]][] = [
	[".jpg", [0xff, 0xd8, 0xff]],
	[".png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
];
const LONGEST = 8;

/** Lets a photo through, and stops at the byte that is too much or shows that it is none. */
function inspect(maxBytes: number) {
	let size = 0;
	let start = Buffer.alloc(0);
	let ending: string | undefined;
	const look = (done: boolean): void => {
		ending ??= SIGNATURES.find(([, bytes]) => start.subarray(0, bytes.length).equals(Buffer.from(bytes)))?.[0];
		if (ending === undefined && (done || start.length >= LONGEST)) throw new HTTPException(415, { message: "send a JPEG or a PNG" });
	};
	const stream = new Transform({
		transform(piece: Buffer, _encoding, callback) {
			try {
				size += piece.length;
				if (size > maxBytes) throw new HTTPException(413, { message: "the photo is too large" });
				if (ending === undefined) {
					start = Buffer.concat([start, piece.subarray(0, LONGEST)]);
					look(false);
				}
				callback(null, piece);
			} catch (err) {
				callback(err as Error);
			}
		},
		flush(callback) {
			try {
				look(true);
				callback();
			} catch (err) {
				callback(err as Error);
			}
		},
	});
	return { stream, ending: () => ending ?? "" };
}

/** Stores the photo in the folder and returns its id. */
async function receive(body: ReadableStream<Uint8Array>, folder: string, maxBytes: number): Promise<string> {
	const id = randomUUID();
	await mkdir(join(folder, "incoming"), { recursive: true });
	const partial = join(folder, "incoming", id);
	const { stream, ending } = inspect(maxBytes);
	try {
		await pipeline(Readable.fromWeb(body), stream, createWriteStream(partial));
		await rename(partial, join(folder, id + ending()));
	} finally {
		await rm(partial, { force: true });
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
		const body = (c.req.raw.body ?? new Blob([]).stream()) as ReadableStream<Uint8Array>;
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
