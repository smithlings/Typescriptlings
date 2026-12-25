import assert from "node:assert/strict";
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";
import { exampleTags, tagFor } from "./consumer.ts";

// Another package, which has installed the one in this folder.
let app: string;
let load: (specifier: string) => Promise<Record<string, unknown>>;
before(async () => {
	app = await mkdtemp(join(tmpdir(), "typescriptlings-app-"));
	await mkdir(join(app, "node_modules", "@acme"), { recursive: true });
	await symlink(import.meta.dirname, join(app, "node_modules", "@acme", "slugs"), "junction");
	await copyFile(join(import.meta.dirname, "consumer.ts"), join(app, "consumer.ts"));
	await writeFile(join(app, "load.ts"), "export const load = (specifier: string) => import(specifier);\n");
	({ load } = await import(pathToFileURL(join(app, "load.ts")).href));
});
after(() => rm(app, { recursive: true, force: true }));

test("labels become tags", () => {
	assert.equal(tagFor("Release Notes"), "#release-notes");
	assert.deepEqual(exampleTags, ["#release-notes", "#known-issues"]);
});

for (const [path, name] of [
	["@acme/slugs", "normalize"],
	["@acme/slugs/testing", "examples"],
] as const) {
	test(`another package can import ${name} from ${path}`, async () => {
		const loaded = await load(path).catch((err: unknown) => assert.fail(`import("${path}") failed: ${String(err).split("\n")[0]}`));
		assert.ok(name in loaded, `${path} loads, but has no export named ${name}`);
	});
}

test("no other file of the package can be imported", async () => {
	const { exports }: { exports: Record<string, unknown> } = JSON.parse(await readFile(join(import.meta.dirname, "package.json"), "utf8"));
	const more = Object.keys(exports).filter((key) => key !== "." && key !== "./testing" && exports[key] !== null);
	assert.deepEqual(more, [], `"exports" opens more than the two promised paths: ${more.join(", ")}`);
	for (const path of ["internal/normalize.ts", "index.ts", "testing.ts", "consumer.ts"]) {
		const error = await load(`@acme/slugs/${path}`).then(
			() => undefined,
			(err: { code?: string }) => err.code,
		);
		assert.equal(
			error,
			"ERR_PACKAGE_PATH_NOT_EXPORTED",
			`any package can import @acme/slugs/${path}, so moving or renaming that file breaks them`,
		);
	}
});

test("consumer.ts also works in another package that installs @acme/slugs", async () => {
	let loaded: Record<string, unknown>;
	try {
		loaded = await import(pathToFileURL(join(app, "consumer.ts")).href);
	} catch (err) {
		assert.fail(`consumer.ts was copied into another package and did not load there: ${String(err).split("\n")[0]}`);
	}
	assert.deepEqual(loaded.exampleTags, ["#release-notes", "#known-issues"]);
});
