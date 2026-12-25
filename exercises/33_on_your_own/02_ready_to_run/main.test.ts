import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
	address,
	exitCode,
	folder,
	mailService,
	otherAddress,
	type Program,
	printed,
	programIn,
	until,
	VERSION,
	working,
} from "../_kit/program.ts";

const start = programIn(import.meta.dirname);

test("it runs with its settings, wherever it is started", async () => {
	const receipts: string[] = [];
	const mail = await mailService((req, res) => {
		req.setEncoding("utf8").on("data", (part: string) => receipts.push(part));
		req.on("end", () => res.end());
	});
	const settings = working(mail);
	const p = start(settings);
	const url = await address(p);

	const health = await fetch(`${url}/healthz`);
	assert.equal(health.status, 200, "GET /healthz");
	assert.equal((await health.text()).trim(), VERSION, "the tests start a copy of your program with this version in its package.json");

	const res = await fetch(`${url}/orders`, { method: "POST", body: "2 loaves" });
	assert.equal(res.status, 201, `POST /orders\n${printed(p)}`);
	const { id } = (await res.json()) as { id: string };
	const files = readdirSync(settings.BAKERY_DATA);
	assert.deepEqual(files, ["orders.txt"], "the files in BAKERY_DATA after an order");
	assert.match(readFileSync(join(settings.BAKERY_DATA, "orders.txt"), "utf8"), /2 loaves/);
	await until(
		() => receipts.join("").includes(id),
		10_000,
		() => `BAKERY_MAIL did not get the receipt\n${printed(p)}`,
	);
	assert.deepEqual(readdirSync(p.cwd), [], "the program left something in the folder where it was started");
});

/** Waits for the program to end, and fails at once when it opens instead. */
async function refuses(p: Program, why: string, names: readonly string[]): Promise<void> {
	let ended = false;
	void p.ended.then(() => (ended = true));
	await until(
		() => ended || p.out.stdout !== "",
		20_000,
		() => `${why}: want the program to end\n${printed(p)}`,
	);
	assert.equal(p.out.stdout, "", `${why}: want nothing on stdout`);
	assert.equal(await exitCode(p, 10_000), 1, `${why}: want exit code 1\n${printed(p)}`);
	for (const name of names) assert.ok(p.out.stderr.includes(name), `${why}: stderr has to name ${name}\n${printed(p)}`);
}

test("settings that are missing or wrong are all named", async () => {
	const good = working("http://localhost:2525/");
	const missing = join(folder(), "no-such-folder");
	const file = join(folder(), "a-file");
	writeFileSync(file, "");
	const all = Object.keys(good);
	await refuses(start({}), "no settings", all);
	await Promise.all([
		refuses(start({ BAKERY_PORT: "", BAKERY_DATA: "", BAKERY_MAIL: "" }), "empty settings", all),
		refuses(start({ ...good, BAKERY_PORT: "80a", BAKERY_MAIL: "localhost" }), "a wrong port and a wrong address", [
			"BAKERY_PORT",
			"BAKERY_MAIL",
		]),
		refuses(start({ ...good, BAKERY_PORT: "0xbb8", BAKERY_MAIL: "localhost:2525" }), "a port in hexadecimal and an address without http", [
			"BAKERY_PORT",
			"BAKERY_MAIL",
		]),
		refuses(start({ ...good, BAKERY_PORT: " ", BAKERY_MAIL: "ftp://localhost/" }), "a space as the port and an address with ftp", [
			"BAKERY_PORT",
			"BAKERY_MAIL",
		]),
		refuses(start({ ...good, BAKERY_PORT: "65536" }), "a port that is too high", ["BAKERY_PORT"]),
		refuses(start({ ...good, BAKERY_DATA: missing }), "a folder that does not exist", ["BAKERY_DATA"]),
		refuses(start({ ...good, BAKERY_DATA: file }), "a file instead of a folder", ["BAKERY_DATA"]),
	]);
	assert.throws(() => readdirSync(missing), { code: "ENOENT" }, "the program made the folder in BAKERY_DATA");
});

test("a port that is in use is named", async () => {
	const settings = working("http://localhost:2525/");
	const { port } = new URL(await address(start(settings)));
	await refuses(start({ ...settings, BAKERY_PORT: port }), "a port in use", [port]);
});

const elsewhere = otherAddress();
test("it accepts connections from other computers", { skip: elsewhere === undefined && "this computer has no other address" }, async () => {
	const p = start(working("http://localhost:2525/"));
	const { port } = new URL(await address(p));
	const res = await fetch(`http://${elsewhere}:${port}/healthz`).catch(() =>
		assert.fail(`only this computer reaches the program: it answers at localhost, and not at ${elsewhere}`),
	);
	assert.equal(res.status, 200);
});
