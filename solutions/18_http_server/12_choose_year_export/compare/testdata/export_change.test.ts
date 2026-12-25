import assert from "node:assert/strict";
import { test } from "node:test";
import { exportApp, type Mark } from "./export.ts";

const settle = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

const marks: Mark[] = [
	{ pupil: "Adeyemi, Tola", subject: "Maths", mark: 2 },
	{ pupil: "Brandt, Jan", subject: "Art", mark: 1 },
];
const FILE = 'pupil,subject,mark\n"Adeyemi, Tola","Maths",2\n"Brandt, Jan","Art",1';

/** Two servers with the same marks, which arrive when the test says so, and the store that they share. */
function group() {
	const { promise, resolve, reject } = Promise.withResolvers<Mark[]>();
	const logged: unknown[] = [];
	const store = new Map<string, string>();
	const shared = { get: async (key: string) => store.get(key), set: async (key: string, value: string) => void store.set(key, value) };
	const server = () => exportApp({ marksOf: () => promise, shared, log: (error) => logged.push(error) });
	return { one: server(), two: server(), resolve, reject, logged };
}

async function click(app: ReturnType<typeof exportApp>): Promise<string> {
	const res = await Promise.race([app.request("/exports/2026", { method: "POST" }), settle().then(settle)]);
	assert.ok(res, "the marks take four minutes, and after one minute without an answer the proxy cuts the connection");
	assert.equal(res.status, 202);
	return res.headers.get("location") ?? assert.fail("where will the file be?");
}

test("the click is answered while the marks are still being collected", async () => {
	const { one, resolve } = group();
	const file = await click(one);
	assert.equal((await one.request(file)).status, 202);
	resolve(marks);
	await settle();
	const res = await one.request(file);
	assert.equal(res.status, 200);
	assert.equal((await res.text()).trimEnd(), FILE);
});

test("the other server knows the file too", async () => {
	const { one, two, resolve } = group();
	const file = await click(one);
	assert.equal((await two.request(file)).status, 202, "while the first server is working on it");
	resolve(marks);
	await settle();
	assert.equal((await (await two.request(file)).text()).trimEnd(), FILE);
});

test("marks that cannot be read are an error for the office at both servers", async () => {
	const { one, two, reject, logged } = group();
	const file = await click(one);
	reject(new Error("database is locked"));
	await settle();
	for (const server of [one, two]) assert.equal((await server.request(file)).status, 500);
	assert.equal(logged.length, 1);
});
