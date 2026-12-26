import assert from "node:assert/strict";
import { test } from "node:test";
import { whoPays } from "./code.ts";

test("an honorary member pays", () => {
	const records = [
		{ name: "Ada", status: "active" },
		{ name: "Bo", status: "paused" },
		{ name: "Cy", status: "honorary" },
		{ name: "Di" },
	];
	assert.deepEqual(whoPays(records), ["Ada", "Cy", "Di"]);
});
