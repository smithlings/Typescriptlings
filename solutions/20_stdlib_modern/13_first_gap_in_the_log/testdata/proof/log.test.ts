import assert from "node:assert/strict";
import { createWriteStream } from "node:fs";
import { mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";

test("a stream follows its file and not the name, and no write fails", { skip: process.platform === "win32" }, async (t) => {
	const folder = await mkdtemp(join(tmpdir(), "typescriptlings-log-"));
	t.after(() => rm(folder, { recursive: true, force: true }));
	const [log, old] = [join(folder, "tickets.log"), join(folder, "tickets.log.1")];
	const start = () => {
		const stream = createWriteStream(log, { flags: "a" });
		return { stream, write: promisify<string, void>((line, done) => stream.write(line, done)) };
	};

	const server = start();
	await server.write("01:59:58\n");
	await rename(log, old);
	await writeFile(log, "");
	await server.write("02:00:03\n");
	assert.equal(await readFile(old, "utf8"), "01:59:58\n02:00:03\n", "the line went into the renamed file");
	await rm(old);
	await server.write("02:05:31\n");
	assert.deepEqual(await readdir(folder), ["tickets.log"]);
	assert.equal(await readFile(log, "utf8"), "", "the new log is empty, and no write has failed");
	server.stream.destroy();

	const again = start();
	await again.write("02:14:12\n");
	assert.equal(await readFile(log, "utf8"), "02:14:12\n", "after a new start the lines are in the log");
	again.stream.destroy();
});
