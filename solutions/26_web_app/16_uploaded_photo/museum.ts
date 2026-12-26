// An upload is a file from a stranger, and it does not come all at once. It arrives in pieces of any
// size, for minutes when the sender has a bad line, and it can stop in the middle or never end:
//
//	for await (const piece of c.req.raw.body) hash.update(piece); // a Uint8Array each time
//
// What the sender says about the file is only a claim. The browser guesses the Content-Type from the
// ending of the name, and a script can send any text. The first bytes of the file itself tell more:
//
//	JPEG    ff d8 ff
//	PNG     89 50 4e 47 0d 0a 1a 0a
//
// A village museum collects old photos. A page on its website sends each one with
// fetch("/photos", { method: "POST", body: file }), so the body is the file and nothing else. The
// museum's screen shows whatever GET /photos lists. Last week the server ran out of memory, and one
// "photo" was a web page.
//
// Done when: the app from `createApp` takes in photos and nothing else:
//  - A JPEG or a PNG of up to `maxBytes` gets 201 and its id, and GET /photos/:id sends the same bytes
//    with the type that the first bytes show, whatever the sender claims. Anything else gets 415.
//  - More than `maxBytes` gets 413, also if the sender never stops: the server reads at most
//    twice `maxBytes`. If a file is too large and no photo, both answers are fine.
//  - Several senders can be at work at the same moment.
//  - The sender can leave in the middle, and the disk can be full. The answer is then no success.
//  - After each upload that did not succeed, no file of it is left, and at no moment does GET /photos
//    list a photo that is not complete.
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
