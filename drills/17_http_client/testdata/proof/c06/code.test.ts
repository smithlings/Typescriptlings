import assert from "node:assert/strict";
import { test } from "node:test";
import { upload } from "./code.ts";

test("the proxy is the same at every attempt", async () => {
	const settings = Object.freeze({ server: "backup.example", proxy: { host: "proxy.local", port: 8080 } });
	const seen: string[] = [];
	const retry = async <T>(attempt: () => Promise<T>): Promise<T> => {
		for (let i = 0; i < 4; i++) await attempt().catch(() => {});
		return attempt();
	};
	assert.throws(() => Object.assign(settings, { proxy: undefined }), TypeError);
	const send = async (host: string, port: number): Promise<string> => {
		seen.push(`${host}:${port}`);
		if (seen.length < 5) throw new Error("offline");
		return "done";
	};
	assert.equal(await upload(settings, retry, send), "done");
	assert.deepEqual(new Set(seen), new Set(["proxy.local:8080"]));
	assert.equal(seen.length, 5);
});
