import assert from "node:assert/strict";
import { test } from "node:test";
import { timetableRoutes } from "./code.ts";

function shop() {
	let saved = "Monday 16:00";
	return { read: async () => saved, write: async (text: string) => void (saved = text) };
}

test("one process shows the change", async () => {
	const app = await timetableRoutes(shop());
	await app.request("/timetable");
	await app.request("/timetable", { method: "PUT", body: "Monday 17:00" });
	assert.equal(await (await app.request("/timetable")).text(), "Monday 17:00");
});

test("a second process, here a second app with the same store, keeps the old one", async () => {
	const store = shop();
	const [a, b] = [await timetableRoutes(store), await timetableRoutes(store)];
	await b.request("/timetable");
	await a.request("/timetable", { method: "PUT", body: "Monday 17:00" });
	assert.equal(await (await b.request("/timetable")).text(), "Monday 16:00");
});
