import assert from "node:assert/strict";
import { test } from "node:test";
import { freePlaces, lessons } from "./code.ts";

test("an old page and a new server: it throws or shows NaN", async () => {
	const same = async () => Response.json(await lessons("monday"));
	assert.equal(await freePlaces(same), 3);
	const otherList = async () => Response.json({ day: "monday", courses: [{ name: "Crawl", free: 3 }] });
	await assert.rejects(freePlaces(otherList), TypeError);
	const otherField = async () => Response.json({ day: "monday", lessons: [{ name: "Crawl", places: 3 }] });
	assert.equal(await freePlaces(otherField), Number.NaN);
});
