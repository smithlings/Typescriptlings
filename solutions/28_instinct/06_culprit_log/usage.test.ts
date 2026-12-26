import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildStatements } from "./usage.ts";

const read = (name: string) => readFileSync(new URL(`./${name}`, import.meta.url), "utf8");

const feed = `# usage feed, December 2026
evt_1,2026-12-01T09:00:00Z,acme,api_calls,500
evt_2,2026-12-02T09:00:00Z,acme,api_calls,500
evt_2,2026-12-02T09:00:00Z,acme,api_calls,500
evt_3,2026-12-03T09:00:00Z,acme,api_calls,700
evt_4,2026-12-04T09:00:00Z,acme,storage_gb,40
evt_5,2026-12-05T09:00:00Z,acme,storage_gb,55
evt_6,2026-12-05T10:00:00Z,acme,seats,3
evt_7,2026-12-06T09:00:00Z,globex,api_calls,200
evt_8,2026-12-07T09:00:00Z,globex,seats,1
evt_9,2026-12-08T09:00:00Z,globex,seats,1
evt_10,2026-11-30T23:59:59Z,globex,api_calls,9999
evt_11,2026-12-09T09:00:00Z,initech,storage_gb,5
`;

const plan = {
	name: "team",
	minimumCents: 1000,
	tiers: {
		api_calls: [
			{ upTo: 1000, centsPerUnit: 2 },
			{ upTo: Number.POSITIVE_INFINITY, centsPerUnit: 1 },
		],
		storage_gb: [{ upTo: Number.POSITIVE_INFINITY, centsPerUnit: 10 }],
		seats: [{ upTo: Number.POSITIVE_INFINITY, centsPerUnit: 800 }],
	},
};

const customers = [
	{ id: "acme", name: "Acme", plan: "team", creditCents: 1000 },
	{ id: "globex", name: "Globex", plan: "team", creditCents: 0 },
	{ id: "initech", name: "Initech", plan: "team", creditCents: 2500 },
];

test("December statements", () => {
	const got = buildStatements(feed, customers, [plan], new Date("2026-12-01T00:00:00Z"), new Date("2027-01-01T00:00:00Z")).map((s) => ({
		customer: s.customer,
		lines: s.lines.map((l) => `${l.meter}=${l.units}`),
		total: s.totalCents,
	}));
	assert.deepEqual(got, [
		{ customer: "acme", lines: ["api_calls=1700", "storage_gb=55", "seats=3"], total: 4650 },
		{ customer: "globex", lines: ["api_calls=200", "seats=2"], total: 2000 },
		{ customer: "initech", lines: ["storage_gb=5"], total: 0 },
	]);
});

test("ANSWER names the function the bug lives in", () => {
	const answer = read("ANSWER").split(/\r?\n/)[0]?.trim() ?? "";
	const hash = createHash("sha256").update(answer).digest("hex");
	assert.equal(
		hash,
		"360d6b3cf5bed72c0add408e832f7e48dce07caaf90d786c67429af6c4652f09",
		`ANSWER says ${JSON.stringify(answer)}, which is not the function the bug lives in. Write only its name, without parentheses`,
	);
});

// Checks the shape of LOG.md only: at least 3 "## " entries, each with the
// four "### " sections and text under every one. It cannot judge the
// reasoning; comparing with the reference log in solutions/ is the check.
test("LOG.md has at least 3 complete entries", () => {
	const sections = ["Hypothesis", "Test", "Result", "Dead ends"];
	const entries = read("LOG.md").split(/^## /m).slice(1);
	assert.ok(entries.length >= 3, `LOG.md has ${entries.length} entries, want at least 3 (one "## " heading per attempt)`);
	for (const entry of entries) {
		const title = entry.split(/\r?\n/)[0] ?? "";
		const parts = entry.split(/^### /m).slice(1);
		for (const name of sections) {
			const part = parts.find((p) => p.startsWith(name));
			assert.ok(part !== undefined, `LOG.md entry "${title}" has no "### ${name}" section`);
			const body = part.slice(name.length).trim();
			assert.ok(body !== "", `LOG.md entry "${title}": "### ${name}" is empty`);
		}
	}
});
