import assert from "node:assert/strict";
import { test } from "node:test";
import { ExitCode, type Io, main } from "./cli.ts";

function capture(): Io & { lines: string[]; errors: string[] } {
	const lines: string[] = [];
	const errors: string[] = [];
	return { lines, errors, out: (l) => lines.push(l), err: (l) => errors.push(l) };
}

test("version prints the package name and version", () => {
	const io = capture();
	assert.equal(main(["version"], {}, io), ExitCode.Ok);
	assert.deepEqual(io.lines, ["deploy 1.3.0"]);
});

test("target prints the host from DEPLOY_URL", () => {
	const io = capture();
	assert.equal(main(["target"], { DEPLOY_URL: "https://deploy.example.com/hooks/1" }, io), 0);
	assert.deepEqual(io.lines, ["deploy.example.com"]);
});

test("a bad DEPLOY_URL is a configuration error", () => {
	const io = capture();
	assert.equal(main(["target"], { DEPLOY_URL: "nope" }, io), 78);
	assert.match(io.errors[0] ?? "", /DEPLOY_URL/);
});

test("no command, or an unknown one, prints the usage", () => {
	for (const argv of [[], ["launch"]]) {
		const io = capture();
		assert.equal(main(argv, {}, io), 64);
		assert.match(io.errors.join("\n"), /usage: deploy/);
	}
});
