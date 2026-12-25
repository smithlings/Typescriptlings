// I AM NOT DONE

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
import { readdir, readFile, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { Hono } from "hono";

const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png" };

/** The names of the photos in the folder, such as "<id>.jpg". */
async function photos(folder: string): Promise<string[]> {
	return (await readdir(folder)).filter((name) => /^[0-9a-f-]{36}\.(jpg|png)$/.test(name));
}

/** The folder is there, and only this app uses it. */
export function createApp(folder: string, maxBytes: number): Hono {
	const app = new Hono();
	app.post("/photos", async (c) => {
		const photo = new Uint8Array(await c.req.arrayBuffer());
		if (photo.length > maxBytes) return c.text("the photo is too large", 413);
		const ending = Object.keys(TYPES).find((ending) => TYPES[ending] === c.req.header("Content-Type"));
		if (ending === undefined) return c.text("send a JPEG or a PNG", 415);
		// The sender's name for the file could be a path or be taken already, so it gets one of ours.
		const id = randomUUID();
		await writeFile(join(folder, id + ending), photo);
		return c.json({ id }, 201);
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
