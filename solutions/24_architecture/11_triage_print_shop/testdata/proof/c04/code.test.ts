import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { loadLetterheads } from "./code.ts";

test("every letterhead is there, and a missing folder stops the start", () => {
	const dir = mkdtempSync(join(tmpdir(), "letterheads-"));
	try {
		writeFileSync(join(dir, "lenz.svg"), "<svg>Lenz</svg>");
		writeFileSync(join(dir, "ott.svg"), "<svg>Ott</svg>");
		const letterheads = loadLetterheads(dir);
		assert.equal(letterheads.size, 2);
		assert.equal(letterheads.get("ott.svg"), "<svg>Ott</svg>");
	} finally {
		rmSync(dir, { recursive: true });
	}
	assert.throws(() => loadLetterheads(dir), { code: "ENOENT" });
});
