import assert from "node:assert/strict";
import { test } from "node:test";
import { letter } from "./code.ts";

test("the office gets the person from the start of the letter", async () => {
	let name = "Ito";
	const fetchFlat = async () => ({ address: "Canal 4", contact: { name, phone: "12" } });
	const text = await letter("f1", fetchFlat, async () => {
		name = "Moss";
	});
	assert.equal(text, "sent, ask Ito on 12");
});

test("a flat without a contact person gets no letter", async () => {
	let printed = 0;
	const text = await letter("f2", async () => ({ address: "Canal 5", contact: null }), async () => void printed++);
	assert.equal(text, "no contact person");
	assert.equal(printed, 0);
});
