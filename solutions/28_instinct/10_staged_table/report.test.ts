import assert from "node:assert/strict";
import { test } from "node:test";
import { renderTable } from "./report.ts";

test("stage 1: columns line up", () => {
	const got = renderTable(
		["customer", "city", "orders"],
		[
			["Ada", "London", "12"],
			["Grace", "Arlington", "3"],
		],
	);
	assert.equal(
		got,
		["customer  city       orders", "--------  ---------  ------", "Ada       London     12", "Grace     Arlington  3"].join("\n"),
	);
});

test("stage 1: no spaces at the end of a line", () => {
	const got = renderTable(["name", "note"], [["Linus", ""]]);
	assert.equal(got, ["name   note", "-----  ----", "Linus"].join("\n"));
});
