import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { exportCsv } from "./export.ts";

// The answer is stored as a hash so it is not in the repo in plain text.
const HOT = "d14451aee1cfd342f9d20e8f88c84355193ea9fb826e9a66ff0d3fe6506006a1";

test("the export still produces the right CSV", () => {
	const csv = exportCsv(
		[{ id: 1, name: "Acme, Inc." }],
		[{ id: "ord_1", customerId: 1, placedAt: new Date(Date.UTC(2026, 2, 3)), cents: 1999, note: 'say "hi"' }],
	);
	assert.equal(csv, 'order,customer,date,amount,note\nord_1,"Acme, Inc.",2026-03-03,19.99,"say ""hi"""\n');
});

test("ANSWER names the function with the most self time", () => {
	const raw = (readFileSync(new URL("ANSWER", import.meta.url), "utf8").split("\n")[0] ?? "").trim();
	assert.notEqual(raw, "", "ANSWER is empty: record a profile of `node bench.ts` and write the hottest function's name in it");
	const name = raw.replace(/\(\)$/, "");
	assert.equal(
		createHash("sha256").update(name).digest("hex"),
		HOT,
		`ANSWER says ${JSON.stringify(name)}, which is not the function with the most self time in a profile of bench.ts. ` +
			"Self time is the time spent in the function's own code, not in what it calls. " +
			"The function that looks expensive when you read the code is often not the one the samples land in",
	);
});
