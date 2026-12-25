import { test } from "node:test";
import { shelfPage } from "./stock.ts";

test("the page for one shelf", (t) => {
	const page = shelfPage("B3", [
		{ medicine: "Ibuprofen 400", pieces: 12 },
		{ medicine: "Salbutamol spray", pieces: 9 },
	]);
	t.assert.snapshot(page);
});
