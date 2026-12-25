import assert from "node:assert/strict";
import { test } from "node:test";
import { groupText, type Ticket } from "./door.ts";

const tonight = { evening: "2026-03-13", time: "19:42" };

const ticketList = () =>
	new Map<string, Ticket>([
		["T-100", { code: "T-100", evening: "2026-03-13", seat: "C12" }],
		["T-101", { code: "T-101", evening: "2026-03-13", seat: "C13" }],
		["T-200", { code: "T-200", evening: "2026-03-14", seat: "A1" }],
	]);

test("every ticket of the sheet is checked, and the refused ones are listed", () => {
	assert.deepEqual(groupText(ticketList(), ["T-200", "T-100", "T-999", "T-101", "T-100"], tonight), [
		"T-200: This ticket is for 2026-03-14",
		"T-999: We do not know this ticket",
		"T-100: This ticket was scanned at 19:42",
		"2 of 5 may go in",
	]);
});

test("a sheet without a bad ticket is one line", () => {
	assert.deepEqual(groupText(ticketList(), ["T-100", "T-101"], tonight), ["2 of 2 may go in"]);
});
