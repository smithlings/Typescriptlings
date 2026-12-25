import assert from "node:assert/strict";
import { test } from "node:test";
import { prepare, type Settings, stopSnooze } from "./alarm.ts";

/** Settings that note each assignment, as the device does. */
function radio(start: Partial<Settings>) {
	const values: Settings = { volume: undefined, station: undefined, snooze: undefined, ...start };
	const clicks: string[] = [];
	const settings = new Proxy(values, {
		set(target, name, value) {
			clicks.push(`${String(name)} = ${JSON.stringify(value)}`);
			return Reflect.set(target, name, value);
		},
	});
	return { settings, values, clicks };
}

test("settings that are complete are left alone", () => {
	const { settings, clicks } = radio({ volume: 7, station: "jazz" });
	prepare(settings);
	assert.deepEqual(clicks, [], "nothing was missing, and the radio clicked for each of these");
});

test("what is missing is filled in, with one click each", () => {
	const empty = radio({});
	prepare(empty.settings);
	assert.deepEqual(empty.values, { volume: 5, station: "news", snooze: undefined });
	assert.equal(empty.clicks.length, 2, `two fields were missing, and it clicked for ${empty.clicks.join(", ")}`);
	const half = radio({ station: "jazz" });
	prepare(half.settings);
	assert.deepEqual(half.clicks, ["volume = 5"]);
	const silent = radio({ volume: 7 });
	prepare(silent.settings);
	assert.deepEqual(silent.clicks, ['station = "news"'], "only the station was missing");
});

test("the light and the beep are choices too", () => {
	const { settings, values, clicks } = radio({ volume: 0, station: "" });
	prepare(settings);
	assert.deepEqual([values.volume, values.station], [0, ""], "somebody wants to wake up without the news");
	assert.deepEqual(clicks, []);
});

test("a snooze time is removed", () => {
	for (const snooze of [395, 0]) {
		const { settings, values, clicks } = radio({ snooze });
		stopSnooze(settings);
		assert.equal(values.snooze, undefined, `the radio still rings ${snooze} minutes after midnight`);
		assert.equal(clicks.length, 1);
	}
});

test("without a snooze time there is nothing to remove", () => {
	const { settings, clicks } = radio({ volume: 3 });
	stopSnooze(settings);
	assert.deepEqual(clicks, [], "there was no snooze time, and the radio clicked");
});
