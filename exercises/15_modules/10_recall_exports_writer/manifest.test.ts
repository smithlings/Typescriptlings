import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { packageJson } from "./manifest.ts";

const text = packageJson("@acme/kit", { ".": "./index.ts", "./*": "./*" }, ["./internal/*"]);

test("public subpaths map to their files", () => {
	const { exports } = JSON.parse(text) as { exports: Record<string, unknown> };
	assert.equal(exports["."], "./index.ts");
	assert.equal(exports["./*"], "./*");
});

test("a private folder is refused by Node, wildcard or not", async (t) => {
	const dir = await mkdtemp(join(tmpdir(), "exports-"));
	t.after(() => rm(dir, { recursive: true, force: true }));
	await writeFile(join(dir, "package.json"), text);
	await writeFile(join(dir, "index.ts"), "export const kit = 1;\n");
	await writeFile(join(dir, "format.ts"), "export const format = 2;\n");
	await writeFile(join(dir, "probe.ts"), "export const load = (specifier: string) => import(specifier);\n");
	await mkdir(join(dir, "internal"));
	await writeFile(join(dir, "internal", "secret.ts"), "export const secret = 3;\n");

	const { load } = (await import(pathToFileURL(join(dir, "probe.ts")).href)) as { load: (s: string) => Promise<unknown> };
	assert.deepEqual({ ...((await load("@acme/kit/format.ts")) as object) }, { format: 2 });
	await assert.rejects(
		load("@acme/kit/internal/secret.ts"),
		{ code: "ERR_PACKAGE_PATH_NOT_EXPORTED" },
		`@acme/kit/internal/secret.ts could be imported. The package.json written was:\n${text}`,
	);
});
