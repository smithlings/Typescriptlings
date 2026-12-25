import assert from "node:assert/strict";
import { test } from "node:test";
import { type Deps, RefusedError, sendNewsletter } from "./mails.ts";

/** The museum with these subscribers. Addresses that start with "old" do not exist any more. */
function museum(...subscribers: string[]) {
	const sent: string[] = [];
	const lines: string[] = [];
	const deps: Deps = {
		store: {
			latestIssue: async () => ({ title: "May", topic: "fossils" }),
			render: async (title) => `<h1>${title}</h1>`,
			subscribers: async () => subscribers,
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
