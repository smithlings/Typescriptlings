import assert from "node:assert/strict";
import { test } from "node:test";
import { exportApp, type Mark } from "./export.ts";

const settle = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

const marks: Mark[] = [
	{ pupil: "Adeyemi, Tola", subject: "Maths", mark: 2 },
	{ pupil: "Brandt, Jan", subject: "Art", mark: 1 },
];
const FILE = 'pupil,subject,mark\n"Adeyemi, Tola","Maths",2\n"Brandt, Jan","Art",1';

/** The office clicks, and follows the `Location` of a 202 until there is something else. */
async function download(app: ReturnType<typeof exportApp>, year: string): Promise<Response> {
	let res = await app.request(`/exports/${year}`, { method: "POST" });
	const file = res.headers.get("location");
	for (let i = 0; i < 100 && res.status === 202; i++) {
		assert.ok(file, "a 202 without a Location leaves the office with nothing to ask for");
		await settle();
		res = await app.request(file);
	}
	return res;
}

test("the office gets all marks of the year as a file", async () => {
	const asked: string[] = [];
	const app = exportApp({
		marksOf: async (year) => {
			asked.push(year);
			return marks;
		},
		log: assert.ifError,
	});
	const res = await download(app, "2026");
	assert.equal(res.status, 200);
	assert.match(res.headers.get("content-type") ?? "", /^text\/csv/);
	assert.equal((await res.text()).trimEnd(), FILE);
	assert.deepEqual(asked, ["2026"]);
});

test("marks that cannot be read are not an empty year", async () => {
	const locked = new Error("database is locked");
	const logged: unknown[] = [];
	const app = exportApp({ marksOf: () => Promise.reject(locked), log: (error) => logged.push(error) });
	const res = await download(app, "2026");
	assert.ok(res.status >= 500, `the database is locked, and the office gets ${res.status} with ${JSON.stringify(await res.text())}`);
	assert.deepEqual(logged, [locked]);
});

test("the next click after a failure gets the file", async () => {
	let locked = true;
	const marksOf = async (): Promise<Mark[]> => {
		if (locked) throw new Error("database is locked");
		return marks;
	};
	const app = exportApp({ marksOf, log: () => {} });
	assert.ok((await download(app, "2026")).status >= 500);
	locked = false;
	const res = await download(app, "2026");
	assert.equal(res.status, 200, "the database works again");
	assert.equal((await res.text()).trimEnd(), FILE);
});

test("a mark that was corrected is in the next file", async () => {
	let year = marks;
	const app = exportApp({ marksOf: async () => year, log: assert.ifError });
	await download(app, "2026");
	year = [{ pupil: "Adeyemi, Tola", subject: "Maths", mark: 1 }];
	assert.equal((await (await download(app, "2026")).text()).trimEnd(), 'pupil,subject,mark\n"Adeyemi, Tola","Maths",1');
});

test("two people who ask for two years at once get their own file each", async () => {
	const marksOf = async (year: string): Promise<Mark[]> => {
		await settle();
		return [{ pupil: "Brandt, Jan", subject: `Art ${year}`, mark: 1 }];
	};
	const app = exportApp({ marksOf, log: assert.ifError });
	const years = ["2025", "2026"];
	const files = await Promise.all(years.map(async (year) => (await (await download(app, year)).text()).trimEnd()));
	assert.deepEqual(
		files,
		years.map((year) => `pupil,subject,mark\n"Brandt, Jan","Art ${year}",1`),
	);
});

test("a click during another one reads the marks anew too", async () => {
	const reads: PromiseWithResolvers<Mark[]>[] = [];
	const marksOf = (): Promise<Mark[]> => {
		const read = Promise.withResolvers<Mark[]>();
		reads.push(read);
		return read.promise;
	};
	const app = exportApp({ marksOf, log: assert.ifError });
	const first = download(app, "2026");
	await settle();
	const second = download(app, "2026");
	await settle();
	assert.equal(reads.length, 2, "a mark was corrected between the two clicks, and the second one did not read it");
	reads[1]?.resolve([{ pupil: "Brandt, Jan", subject: "Art", mark: 2 }]);
	reads[0]?.resolve(marks);
	assert.equal((await (await first).text()).trimEnd(), FILE);
	assert.equal((await (await second).text()).trimEnd(), 'pupil,subject,mark\n"Brandt, Jan","Art",2');
});

test("a quote in a name does not end the field", async () => {
	const app = exportApp({ marksOf: async () => [{ pupil: 'Li, Mei "May"', subject: "Art", mark: 1 }], log: assert.ifError });
	assert.equal((await (await download(app, "2026")).text()).trimEnd(), 'pupil,subject,mark\n"Li, Mei ""May""","Art",1');
});

test("a year without marks is a file with its header line", async () => {
	const res = await download(exportApp({ marksOf: async () => [], log: assert.ifError }), "2031");
	assert.equal(res.status, 200);
	assert.equal((await res.text()).trimEnd(), "pupil,subject,mark");
});
