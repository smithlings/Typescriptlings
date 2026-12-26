import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { type DashboardApi, loadDashboard } from "./dashboard.ts";

test("all three requests are in flight at once", async () => {
	const started: string[] = [];
	const profile = Promise.withResolvers<{ name: string }>();
	const unread = Promise.withResolvers<number>();
	const plan = Promise.withResolvers<string>();
	const api: DashboardApi = {
		profile: () => {
			started.push("profile");
			return profile.promise;
		},
		unread: () => {
			started.push("unread");
			return unread.promise;
		},
		plan: () => {
			started.push("plan");
			return plan.promise;
		},
	};

	const result = loadDashboard(api, "u1");
	await setImmediate();
	assert.deepEqual(started, ["profile", "unread", "plan"], "requests were started one after another");

	plan.resolve("team");
	unread.resolve(3);
	profile.resolve({ name: "Ada" });
	assert.equal(await result, "Ada (team): 3 unread");
});

test("when every request fails, the load rejects and no failure is left unhandled", async (t) => {
	const unhandled: unknown[] = [];
	const onUnhandled = (reason: unknown): void => void unhandled.push(reason);
	process.on("unhandledRejection", onUnhandled);
	t.after(() => process.off("unhandledRejection", onUnhandled));
	const profile = Promise.withResolvers<{ name: string }>();
	const result = loadDashboard(
		{
			profile: () => profile.promise,
			unread: async () => {
				throw new Error("unread is down");
			},
			plan: async () => {
				throw new Error("plan is down");
			},
		},
		"u1",
	).then(
		() => "loaded",
		() => "rejected",
	);
	await setImmediate();
	profile.reject(new Error("profile is down"));
	assert.equal(await result, "rejected");
	await setImmediate();
	assert.deepEqual(
		unhandled.map(String),
		[],
		"unread and plan failed while the load was waiting for something else, so nobody handled it; in a server that ends the process",
	);
});
