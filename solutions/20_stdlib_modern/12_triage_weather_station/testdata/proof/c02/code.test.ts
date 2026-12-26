import assert from "node:assert/strict";
import { test } from "node:test";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { stationName } from "./code.ts";

test("the names are there at once", () => {
	assert.equal(stationName("12"), "Harbour");
	assert.equal(stationName("99"), "station 99");
});

test("without the file the program ends with an error", async () => {
	const code = await new Promise((resolve) => {
		const env = { ...process.env, STATIONS: "/nowhere/stations.json" };
		execFile(process.execPath, [fileURLToPath(new URL("./code.ts", import.meta.url))], { env }, (error) => resolve(error?.code));
	});
	assert.equal(code, 1);
});
