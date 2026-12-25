import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { spawn } from "node:child_process";
import { once } from "node:events";

async function folder(t: TestContext): Promise<string> {
	const path = await mkdtemp(join(tmpdir(), "weather-"));
	t.after(() => rm(path, { recursive: true, force: true }));
	return path;
}

const program = (path: string) => `
import { createServer } from "node:http";
import { download } from ${JSON.stringify(new URL("./code.ts", import.meta.url).href)};
const server = createServer((req, res) => download(${JSON.stringify(path)}, req.url.slice(1), res));
server.listen(0, "127.0.0.1", () => console.log(server.address().port));
`;

test("one visitor who asks for tomorrow ends the server", async (t) => {
	const path = await folder(t);
	await writeFile(join(path, "2026-01-07.csv"), "10:00,4.1\n");
	const child = spawn(process.execPath, ["--input-type=module", "-e", program(path)], { stdio: ["ignore", "pipe", "pipe"] });
	t.after(() => child.kill());
	let problem = "";
	child.stderr.on("data", (chunk) => (problem += chunk));
	const [port] = await once(child.stdout, "data");
	const address = `http://127.0.0.1:${`${port}`.trim()}`;
	assert.equal(await (await fetch(`${address}/2026-01-07`)).text(), "10:00,4.1\n");
	const ended = once(child, "close");
	await assert.rejects(fetch(`${address}/2026-01-08`).then((res) => res.text()));
	assert.deepEqual(await ended, [1, null]);
	assert.match(problem, /ENOENT/);
});
