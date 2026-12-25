// The pack deploy installs nothing. Its exercises start programs with Node and stop them again.
import { own, rm } from "./files.ts";
import { realTest, removeEmptyState } from "./npm.ts";
import { isOn, onFile, type Pack, packState } from "./pack.ts";
import { inRepo } from "./paths.ts";

export const deploy: Pack = {
	name: "deploy",
	teaches: "a program that others start and stop: settings and secrets, health and readiness, the end after SIGTERM",
	needs: "nothing but Node. Docker is not needed, and no image is built",
	download: "nothing",
	opening: "This pack installs nothing. Setup only runs a test, so it has no question.",
	async setup(w) {
		w.of = 1;
		await realTest(w, "deploy", "A program starts, gets the signal SIGTERM, cleans up and ends.");
	},
	missing: async () => undefined,
	async remove(w) {
		own(onFile("deploy"));
		if (!isOn(deploy)) return w.say("There is nothing to remove: the pack deploy is not set up.");
		w.say("Removing the extra pack deploy\n");
		w.say("Setup has installed nothing, so this only turns the pack off. It leaves these alone:");
		w.say(`  - your code in extras/deploy/exercises and your progress in ${inRepo(packState("deploy"))}`);
		await w.yes("Do this now?");
		await rm(onFile("deploy"), { force: true });
		await removeEmptyState("deploy");
		w.say("\nDone. The pack deploy is off.");
	},
};
