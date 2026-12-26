import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { inspect } from "node:util";
import { run, within } from "../../_kit/deploy.ts";
import { ConfigError, type Env, loadConfig } from "./config.ts";

const dir = mkdtempSync(join(tmpdir(), "typescriptlings-ferry-"));
after(() => rmSync(dir, { recursive: true, force: true }));

const KEY = "pay-77-marker-KEY";
const file = (name: string, text: string): string => {
	writeFileSync(join(dir, name), text);
	return join(dir, name);
};
const GOOD = { PORT: "3000", HARBOUR_URL: "https://harbour.example.com/times", PAYMENT_KEY_FILE: file("key", `${KEY}\n`) };

/** The names of the settings that the error is about, after a look at its form. */
function wrong(env: Env): string[] {
	let config: unknown;
	try {
		config = loadConfig(env);
	} catch (err) {
		assert.ok(err instanceof ConfigError, `loadConfig threw ${inspect(err)}`);
		const names = Object.keys(GOOD).filter((name) => err.problems.some((text) => text.includes(name)));
		assert.equal(err.problems.length, names.length, `one text for each setting that is wrong: ${inspect(err.problems)}`);
		return names;
	}
	assert.fail(`loadConfig accepted ${inspect(env)} and returned ${inspect(config)}`);
}

test("good settings are returned", () => {
	assert.deepEqual({ ...loadConfig(GOOD) }, { port: 3000, harbourUrl: GOOD.HARBOUR_URL, paymentKey: KEY });
	const { PORT: _, ...noPort } = GOOD;
	assert.equal(loadConfig(noPort).port, 8080, "the port when PORT is not set");
	assert.equal(loadConfig({ ...GOOD, PORT: "" }).port, 8080, "the port when PORT is empty");
	assert.equal(loadConfig({ ...GOOD, PORT: "0" }).port, 0);
	const plain = "http://harbour.example.com";
	assert.equal(loadConfig({ ...GOOD, HARBOUR_URL: plain }).harbourUrl, plain, "the address as it was given");
	assert.equal(loadConfig({ ...GOOD, PORT: "65535" }).port, 65535);
	assert.equal(loadConfig({ ...GOOD, PAYMENT_KEY_FILE: file("windows", `  ${KEY}\r\n`) }).paymentKey, KEY);
});

test("a setting that is missing or empty is named", () => {
	for (const name of ["HARBOUR_URL", "PAYMENT_KEY_FILE"]) {
		assert.deepEqual(wrong({ ...GOOD, [name]: undefined }), [name]);
		assert.deepEqual(wrong({ ...GOOD, [name]: "" }), [name]);
	}
});

test("a port is a whole number in digits", () => {
	for (const PORT of ["http", "0x50", " 80 ", "1e3", "80.5", "-1", "65536", "80a"]) assert.deepEqual(wrong({ ...GOOD, PORT }), ["PORT"]);
});

test("an address is http or https", () => {
	for (const HARBOUR_URL of ["localhost:4000", "harbour", "ftp://harbour.example.com"]) {
		assert.deepEqual(wrong({ ...GOOD, HARBOUR_URL }), ["HARBOUR_URL"]);
	}
});

test("a file without a key in it is no key", () => {
	for (const path of [file("empty", ""), file("blank", " \n\n"), join(dir, "nowhere"), dir]) {
		assert.deepEqual(wrong({ ...GOOD, PAYMENT_KEY_FILE: path }), ["PAYMENT_KEY_FILE"]);
	}
});

test("everything that is wrong is named at once", () => {
	assert.deepEqual(wrong({}), ["HARBOUR_URL", "PAYMENT_KEY_FILE"]);
	assert.deepEqual(wrong({ PORT: "x", HARBOUR_URL: "x", PAYMENT_KEY_FILE: join(dir, "x") }), Object.keys(GOOD));
});

/** Every text in a value, also in fields that console.log does not show. */
function texts(value: unknown, seen = new Set<unknown>()): string[] {
	if (typeof value !== "object" || value === null) return typeof value === "function" ? [] : [String(value)];
	if (seen.has(value)) return [];
	seen.add(value);
	const inside = value instanceof Map || value instanceof Set ? [...value] : [];
	const fields = Reflect.ownKeys(value).map((key) => (value as Record<PropertyKey, unknown>)[key]);
	return [inspect(value, { depth: 9 }), ...[...inside, ...fields].flatMap((part) => texts(part, seen))];
}

test("a value that somebody has set is never in the error", () => {
	const password = "Wq8Zr5Tn2Lx";
	const digits = "9021077119934";
	const host = "zq7vk.j4wxh";
	const cases: { env: Env; secret: string }[] = [
		...Object.keys(GOOD).map((name) => ({ env: { ...GOOD, [name]: KEY }, secret: KEY })),
		{ env: { ...GOOD, PORT: digits }, secret: digits },
		{ env: { ...GOOD, HARBOUR_URL: `postgres://ferry:${password}@db.example.com/tickets` }, secret: password },
		{ env: { ...GOOD, HARBOUR_URL: `postgres://ferry:${password}@${host}/tickets` }, secret: host },
		// These two settings are right. The error is about another one.
		{ env: { ...GOOD, PORT: "x" }, secret: KEY },
		{ env: { ...GOOD, PORT: "x", HARBOUR_URL: `https://ferry:${password}@harbour.example.com` }, secret: password },
	];
	for (const { env, secret } of cases) {
		assert.throws(
			() => loadConfig(env),
			(err) => {
				const all = [...texts(err), JSON.stringify(err)];
				for (let i = 0; i + 5 <= secret.length; i++) {
					const part = secret.slice(i, i + 5);
					const found = all.find((text) => text.includes(part));
					assert.equal(found, undefined, `with ${inspect(env)}, "${part}" of the secret ${secret} is in the error`);
				}
				return true;
			},
		);
	}
});

test("the program starts with good settings, and refuses clearly without", async (t) => {
	const main = join(import.meta.dirname, "main.ts");
	const bad = run(t, main, { PORT: "x", HARBOUR_URL: "", PAYMENT_KEY_FILE: KEY });
	assert.equal(await within(bad.ended, "the program did not end"), 1, `the exit code. It printed:\n${bad.err()}`);
	assert.equal(bad.out(), "", "nothing has started");
	for (const name of Object.keys(GOOD)) assert.ok(bad.err().includes(name), `${name} is not in:\n${bad.err()}`);
	assert.ok(!bad.err().includes(KEY), `the key is in the log:\n${bad.err()}`);

	const good = run(t, main, { ...GOOD, PORT: "0" });
	const line = await within(good.firstLine, "the program printed nothing");
	assert.match(line, /^listening on port \d+$/, good.err());
	assert.equal(await (await fetch(`http://127.0.0.1:${line.split(" ").at(-1)}`)).text(), "one ticket, please");
});
