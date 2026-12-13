import assert from "node:assert/strict";
import { test } from "node:test";
import { AuditLog } from "./logger.ts";

test("an audit log writes to whatever sink it is given", () => {
	const lines: string[] = [];
	const log = new AuditLog({ write: (line) => lines.push(line) });
	log.record("ada", "deleted invoice in_1");
	assert.deepEqual(lines, ["ada deleted invoice in_1"]);
});
