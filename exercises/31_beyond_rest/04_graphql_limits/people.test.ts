import assert from "node:assert/strict";
import { test } from "node:test";
import { GraphQLError } from "graphql";
import { ask } from "../_kit/graphql.ts";
import { createApp, LIMIT, LISTS, type Person, type Store } from "./people.ts";

/** Everybody has 10 friends and 10 photos. After 2000 calls the database gives up. */
function town() {
	let calls = 0;
	const call = () => {
		calls += 1;
		if (calls > 2000) throw new Error("the database is overloaded");
	};
	const person = (id: number): Person => ({ id: `${id % 97}`, name: `Person ${id % 97}`, bestFriendId: `${(id + 1) % 97}` });
	const store: Store = {
		async person(id) {
			call();
			return person(Number(id));
		},
		async friends(id) {
			call();
			return Array.from({ length: 10 }, (_, i) => person(Number(id) + i + 1));
		},
		async photos(id) {
			call();
			return Array.from({ length: 10 }, (_, i) => `/photos/${id}/${i}.jpg`);
		},
	};
	return { app: createApp(store), calls: () => calls };
}

async function refused(query: string, why: string): Promise<void> {
	const { app, calls } = town();
	const res = await ask(app, query);
	const text = (await res.text()).slice(0, 200);
	assert.equal(calls(), 0, `${why}, so the store must not be asked, and it was asked ${calls()} times`);
	assert.equal(res.status, 400, `${why}, and the answer was ${res.status} ${text}`);
	assert.match(text, /too expensive/, `${why}, and the message has to say so`);
}

async function answered(query: string, why: string): Promise<{ data: Record<string, unknown> }> {
	const res = await ask(town().app, query);
	const text = await res.text();
	assert.equal(res.status, 200, `${why}, and the answer was ${res.status} ${text.slice(0, 200)}`);
	return JSON.parse(text);
}

const inFriends = (levels: number, inside: string): string => "friends { ".repeat(levels) + inside + " }".repeat(levels);

test("the page of a person costs 123, and gets its answer", async () => {
	const body = await answered(`{ person(id: "1") { name friends { name photos { url } } } }`, "this query costs 123");
	const { friends } = body.data.person as { friends: { photos: unknown[] }[] };
	assert.equal(friends.length, 10);
	assert.equal(friends[0]?.photos.length, 10);
});

test("friends of friends of friends of friends are too expensive", async () => {
	await refused(`{ person(id: "1") { ${inFriends(4, "name")} } }`, "this query costs 11112");
	await refused(`{ person(id: "1") { ${inFriends(3, "name")} } }`, "this query costs 1112");
});

test("a deep query that is cheap gets its answer", async () => {
	const levels = 100;
	await answered(`{ person(id: "1") { ${"bestFriend { ".repeat(levels)}name${" }".repeat(levels)} } }`, "this query is deep and costs 102");
});

test("fragments do not hide the cost", async () => {
	const card = "fragment Card on Person { friends { ...Small } } fragment Small on Person { friends { friends { name } } }";
	await refused(`{ person(id: "1") { ...Card } } ${card}`, "with its fragments this query costs 1112");
	await refused(
		`{ person(id: "1") { ... { ${inFriends(3, "... on Person { name }")} } } }`,
		"with its inline fragments this query costs 1112",
	);
	await answered(`{ person(id: "1") { ...Card } } fragment Card on Person { friends { name } }`, "with its fragment this query costs 12");
});

test("a list costs 1 itself, and what stands inside costs 10 times as much", async () => {
	const people = (count: number) => Array.from({ length: count }, (_, i) => `p${i}: person(id: "${i}") { friends { friends { name } } }`);
	await answered(`{ ${people(8).join(" ")} }`, "each of the 8 people costs 1 + 1 + 10 + 100, together 896");
	await refused(`{ ${people(9).join(" ")} }`, "each of the 9 people costs 1 + 1 + 10 + 100, together 1008");
});

test("a fragment costs its fields each time it is used", async () => {
	const people = (count: number) => Array.from({ length: count }, (_, i) => `p${i}: person(id: "${i}") { ...Card }`).join(" ");
	const card = "fragment Card on Person { friends { friends { name } } }";
	await refused(`{ ${people(10)} } ${card}`, "the fragment stands in 10 places, and this query costs 1120");
	await answered(`{ ${people(8)} } ${card}`, "the fragment stands in 8 places, and this query costs 896");
});

test("a list with another name is still a list", async () => {
	await refused(`{ person(id: "1") { ${"f: friends { ".repeat(3)}name${" }".repeat(3)} } }`, "with its aliases this query costs 1112");
});

test("many cheap questions in one query are expensive together", async () => {
	const people = (count: number) => `{ ${Array.from({ length: count }, (_, i) => `p${i}: person(id: "${i}") { name }`).join(" ")} }`;
	await refused(people(LIMIT / 2 + 1), "501 people cost 2 each");
	const body = await answered(people(LIMIT / 2), "500 people cost 2 each, and that is just allowed");
	assert.equal(Object.keys(body.data).length, 500);
});

test("the count ends soon, also when a small text stands for millions of fields", async (t) => {
	const levels = 21;
	const twice = (i: number) => `fragment F${i} on Person { a: bestFriend { ...F${i + 1} } b: bestFriend { ...F${i + 1} } }`;
	const query = `{ person(id: "1") { ...F0 } } ${Array.from({ length: levels }, (_, i) => twice(i)).join(" ")} fragment F${levels} on Person { name }`;
	// Every count has to look a field up in LISTS, so the looks are its steps.
	const has = LISTS.has.bind(LISTS);
	let steps = 0;
	t.mock.method(LISTS, "has", (name: string) => {
		steps += 1;
		if (steps > 50 * LIMIT) throw new GraphQLError("the test has stopped this count");
		return has(name);
	});
	const res = await ask(town().app, query);
	assert.ok(
		steps <= 50 * LIMIT,
		`the limit is ${LIMIT}, and the server still counts after ${steps} fields of a text with ${query.length} characters`,
	);
	assert.equal(res.status, 400);
	assert.match(await res.text(), /too expensive/);
});

test("a fragment that contains itself is refused, and the server lives on", async () => {
	const res = await ask(town().app, `{ person(id: "1") { ...A } } fragment A on Person { friends { ...A } }`);
	assert.equal(res.status, 400, "graphql has a check for this, and it has to run first");
	assert.match(await res.text(), /Cannot spread fragment|too expensive/);
});
