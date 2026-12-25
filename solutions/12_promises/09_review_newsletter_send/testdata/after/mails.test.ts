import assert from "node:assert/strict";
import { test } from "node:test";
import { type Deps, RefusedError, remindGuests, sendNewsletter } from "./mails.ts";

/** The museum with these subscribers. Addresses that start with "old" do not exist any more. */
function museum(...subscribers: string[]) {
	const sent: string[] = [];
	const lines: string[] = [];
	const deps: Deps = {
		store: {
			latestIssue: async () => ({ title: "May", topic: "fossils" }),
			render: async (title) => `<h1>${title}</h1>`,
			subscribers: async () => subscribers,
			tour: async () => ({ title: "Bones", time: "10:00", groupId: "g1" }),
			group: async () => ({ memberIds: [1, 2] }),
			addresses: async (ids) => ids.map((id) => `guest${id}@example.com`),
		},
		mailer: {
			send: async (address) => {
				if (address.startsWith("old")) throw new RefusedError(address);
				sent.push(address);
			},
		},
		log: { save: async (line) => void lines.push(line) },
	};
	return { deps, sent, lines };
}

test("everyone gets the newsletter, and the log says so", async () => {
	const { deps, sent, lines } = museum("ada@example.com", "ben@example.com");
	assert.deepEqual(await sendNewsletter(deps), { sent: 2, refused: [] });
	assert.deepEqual(sent, ["ada@example.com", "ben@example.com"]);
	assert.deepEqual(lines, ["May: 2 sent, 0 refused"]);
});

test("a refused address is in the report", async () => {
	const { deps } = museum("ada@example.com", "ben@example.com", "old@example.com");
	assert.deepEqual(await sendNewsletter(deps), { sent: 2, refused: ["old@example.com"] });
});

test("every guest of the tour is reminded", async () => {
	const { deps, sent, lines } = museum();
	await remindGuests(deps, "t1");
	assert.deepEqual(sent, ["guest1@example.com", "guest2@example.com"]);
	assert.deepEqual(lines, ["Bones: 2 guests reminded"]);
});
