import assert from "node:assert/strict";
import { test } from "node:test";
import { type Decision, decisions, type Protocol, type Reason } from "./decisions.ts";

interface Case {
	/** The choices that serve the case, each with the reasons that are true for it. */
	good: Partial<Record<Protocol, Reason[]>>;
	/** What goes wrong with a choice. */
	trouble: Partial<Record<Protocol, string>>;
	/** The fact to look at again, for all other choices. */
	fact: string;
	/** Reasons that are true here and still do not decide the case, each with a question. */
	alsoTrue?: Partial<Record<Reason, string>>;
}

const OPEN = "many strangers ask for the same thing again and again";
const SIMPLE = "one client asks a few plain questions, and nothing else has to be solved";

/** Reasons that sound good and decide nothing. */
const empty: Partial<Record<Reason, string>> = {
	"it is the fastest": "nobody has measured that, and it does not say what takes time in this case",
	"the data is always fresh": "that depends on the server and its caches, and every protocol here can send fresh data",
	"the messages have types, so there are fewer mistakes": "several protocols can have types, REST too, as chapter 23 shows",
	"it can do the most, so it still fits when the program grows": "the header asks for the simplest one that serves the case as it is",
};

const cases: Record<keyof typeof decisions, Case> = {
	timetable: {
		good: { REST: [OPEN] },
		trouble: {
			GraphQL:
				"a query usually travels in a POST, and a shared cache does not keep the answer to that. A million readers ask for the same thing",
			gRPC: "a stranger with curl or a web page cannot call this without your contract and extra tools",
			webhook: "you would have to know the readers and call each of them",
		},
		fact: "it changes once a day, so nobody has to wait for news",
	},
	travel: {
		good: { GraphQL: ["the questions differ from client to client, and change often"] },
		trouble: {
			REST: "that is what they have: six requests for a page, and a new address whenever a team changes its page",
			gRPC: "a method has one fixed answer, so three teams would need three methods for each page, and a browser needs a translator for gRPC itself",
		},
		fact: "three teams show different parts of the same data",
	},
	stock: {
		good: { gRPC: ["one owner has both ends, and the cost of every message counts"] },
		trouble: {
			REST: "it would work, and it is JSON that costs more here than the work itself",
			GraphQL: "each call would also have to read and check a query, and it is always the same question",
			webhook: "the order service needs an answer now, not a message later",
		},
		fact: "the order service asks, and needs one short answer to each question",
	},
	parcel: {
		good: { SSE: ["the news comes at times that nobody knows, and the reader has nothing to say"] },
		trouble: {
			WebSocket:
				"it would work, and it can do more than is needed: the customer never sends, and you have to write the reconnecting yourself",
			REST: "to show a change at once, the page would have to ask every few seconds for days, and nearly always hear that nothing is new",
			webhook: "a browser is not a server, so nobody can call it",
			gRPC: "a browser cannot speak gRPC itself without a translator",
		},
		fact: "the customer only looks, and nobody knows when the next change comes",
	},
	whiteboard: {
		good: { WebSocket: ["everybody causes news and waits for the news of the others"] },
		trouble: {
			SSE: "events go in one direction only. Every movement of a pointer would be a request of its own",
			REST: "everybody would have to ask many times in a second whether somebody has drawn",
			gRPC: "a browser cannot speak gRPC itself without a translator, and that one cannot stream in both directions",
		},
		fact: "each browser sends and receives many small messages in a second",
	},
	invoice: {
		good: { webhook: ["the receiver can be called itself, and does not have to wait on the line"] },
		trouble: {
			SSE: "the shop would have to hold a connection open for weeks, and a payment during a restart is easily missed",
			WebSocket: "the shop would have to hold a connection open for weeks, for one message",
			REST: "the shop would have to ask again and again for weeks",
		},
		fact: "the shop has a server of its own, and the news may come after weeks",
		alsoTrue: {
			"the news comes at times that nobody knows, and the reader has nothing to say":
				"that is true here, but it fits SSE as well. What can a shop with its own server do that a browser cannot?",
		},
	},
	openingHours: {
		good: { REST: [SIMPLE] },
		trouble: {
			GraphQL: "a schema, resolvers and a cost limit, for one list and one form",
			gRPC: "a contract, generated code and a translator for the browser, for one list and one form",
			WebSocket: "nobody waits for news here, somebody fills in a form",
		},
		fact: "it is one list and one form, and one team writes both ends",
	},
};

for (const [name, { good, trouble, fact, alsoTrue }] of Object.entries(cases)) {
	test(`${name}: the protocol and the reason fit`, () => {
		const { protocol, because }: Decision = decisions[name as keyof typeof decisions];
		const reasons = good[protocol];
		if (reasons === undefined) assert.fail(`${protocol} for ${name}: ${trouble[protocol] ?? fact}`);
		assert.equal(empty[because], undefined, `${protocol} serves ${name}, but "${because}" is no reason for it: ${empty[because]}`);
		assert.equal(alsoTrue?.[because], undefined, `${protocol} serves ${name}, but look at the reason again: ${alsoTrue?.[because]}`);
		assert.ok(reasons.includes(because), `${protocol} serves ${name}, but this is not the fact that decides the case: "${because}"`);
	});
}
