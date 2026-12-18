import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const HERE = import.meta.dirname;
// The package's JS entry point, run with node: node_modules/.bin/biome is a
// shell script, which Windows cannot spawn without a shell.
const BIOME = join(HERE, "..", "..", "..", "node_modules", "@biomejs", "biome", "bin", "biome");

// The lines that break the team's rules, as file:line. Each must be reported once.
const WANTED = [
	"cli.mts:8",
	"cli.mts:20",
	"invoices.mts:13",
	"invoices.mts:21",
	"invoices.mts:22",
	"webhooks.mts:11",
	"webhooks.mts:20",
	"webhooks.mts:21",
];

interface Diagnostic {
	category?: string;
	location?: { path?: string; start?: { line?: number } };
}

function lint(): Diagnostic[] {
	const dir = mkdtempSync(join(tmpdir(), "team-lint-"));
	try {
		for (const f of readdirSync(join(HERE, "corpus")).filter((n) => n.endsWith(".mts"))) {
			copyFileSync(join(HERE, "corpus", f), join(dir, f));
		}
		copyFileSync(join(HERE, "lint.json"), join(dir, "lint.json"));
		const r = spawnSync(process.execPath, [BIOME, "lint", "--config-path", "lint.json", "--reporter=json", "--max-diagnostics=500", "."], {
			cwd: dir,
			encoding: "utf8",
		});
		const start = r.stdout.indexOf("{");
		assert.ok(start >= 0, `biome printed no report. Is lint.json valid JSON and a valid Biome config?\n${r.stdout}${r.stderr}`);
		const report = JSON.parse(r.stdout.slice(start)) as { diagnostics: Diagnostic[] };
		const broken = report.diagnostics.filter((d) => !d.category?.startsWith("lint/"));
		assert.deepEqual(broken, [], "biome reported a problem with the config itself, not with the code");
		return report.diagnostics;
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

function source(where: string): string {
	const [file = "", line = "0"] = where.split(":");
	return (readFileSync(join(HERE, "corpus", file), "utf8").split("\n")[Number(line) - 1] ?? "").trim();
}

test("lint.json flags exactly the lines that break the team's rules", () => {
	const got = new Map<string, string[]>();
	for (const d of lint()) {
		const where = `${d.location?.path?.replaceAll("\\", "/").replace(/^\.\//, "")}:${d.location?.start?.line}`;
		got.set(where, [...(got.get(where) ?? []), d.category ?? "?"]);
	}
	const problems: string[] = [];
	for (const where of WANTED) {
		if (!got.has(where)) problems.push(`${where} breaks a team rule but was not reported: ${source(where)}`);
	}
	for (const [where, rules] of got) {
		if (!WANTED.includes(where)) problems.push(`${where} was reported (${rules.join(", ")}), but the team allows it: ${source(where)}`);
		else if (rules.length > 1) problems.push(`${where} was reported ${rules.length} times (${rules.join(", ")}), want once`);
	}
	assert.deepEqual(problems, []);
});
