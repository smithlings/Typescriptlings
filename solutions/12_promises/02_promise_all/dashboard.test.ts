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
