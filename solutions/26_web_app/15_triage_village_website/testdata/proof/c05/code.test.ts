import assert from "node:assert/strict";
import { test } from "node:test";
import { priceRoute } from "./code.ts";

test("asking twice is the same as asking once", async () => {
	const app = priceRoute(new Map([["Friday", "120 euros"]]));
	const ask = (evening: string) => app.request("/hall/price", { method: "POST", body: new URLSearchParams({ evening }) });
	const pages = [await (await ask("Friday")).text(), await (await ask("Friday")).text()];
	assert.deepEqual(pages, Array(2).fill("<p>The hall costs 120 euros on a Friday.</p>"));
	assert.equal((await ask("<b>")).status, 422);
});
