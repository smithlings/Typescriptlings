import assert from "node:assert/strict";
import { test } from "node:test";
import { LogLevel, levelName, shouldLog } from "./log_level.ts";

test("levels at or above the minimum are logged", () => {
	assert.equal(shouldLog(LogLevel.Warn, LogLevel.Info), true);
	assert.equal(shouldLog(LogLevel.Debug, LogLevel.Info), false);
});

test("a level has a name", () => {
	assert.equal(levelName(LogLevel.Error), "Error");
});

test("only the listed levels are LogLevels", () => {
	// @ts-expect-error: 25 is not a level
	shouldLog(25, LogLevel.Info);
});
