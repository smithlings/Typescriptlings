import assert from "node:assert/strict";
import { test } from "node:test";
import { ask } from "../_kit/graphql.ts";
import { type BookPage, bookPage } from "./book_page.ts";
import { bookshop, type Services } from "./server.ts";

const working: Services = {
	title: async (id) => (id === "b1" ? "Moby Dick" : undefined),
	cents: async () => 1250,
	reviews: async () => [{ stars: 4, text: "Long, with a whale." }],
};

const down = (service: string) => async (): Promise<never> => {
	throw new Error(`${service}: no answer`);
};

/** The page of a book, while the given services behave differently. */
function page(changed: Partial<Services> = {}, id = "b1"): Promise<BookPage | undefined> {
	const app = bookshop({ ...working, ...changed });
	return bookPage((query, variables) => ask(app, query, variables), id);
}

/** What came of it, as text, so that a failure can show it. */
const outcome = (promise: Promise<unknown>): Promise<string> =>
	promise.then(
		(value) => `resolved with ${JSON.stringify(value)}`,
		(err: unknown) => `rejected with ${String(err)}`,
	);

test("a book with its price and its reviews", async () => {
	assert.deepEqual(await page(), { title: "Moby Dick", cents: 1250, reviews: [{ stars: 4, text: "Long, with a whale." }] });
});

test("the reviews are down, and the page says so", async () => {
	assert.deepEqual(
		await page({ reviews: down("reviews") }),
		{ title: "Moby Dick", cents: 1250, reviews: "unavailable" },
		"the review service gave no answer, and the page has to say that and show the rest",
	);
});

test("one review that is broken makes all of them unavailable", async () => {
	const reviews = async () => [{ stars: 4.5, text: "The schema wants whole stars." }];
	assert.deepEqual(
		await page({ reviews }),
		{ title: "Moby Dick", cents: 1250, reviews: "unavailable" },
		"the path of the error goes on after `reviews`",
	);
});

test("a book that readers cannot review has no reviews", async () => {
	assert.deepEqual(await page({ reviews: async () => null }), { title: "Moby Dick", cents: 1250, reviews: [] });
	assert.deepEqual(await page({ reviews: async () => [] }), { title: "Moby Dick", cents: 1250, reviews: [] });
});

test("a book whose price fails is not a book that does not exist", async () => {
	const got = await outcome(page({ cents: down("prices") }));
	assert.match(got, /^rejected.*prices: no answer/, `the price service gave no answer, and bookPage ${got}`);
});

test("a title that fails is an error too, also when the reviews fail with it", async () => {
	for (const changed of [{ title: down("titles") }, { title: down("titles"), reviews: down("reviews") }]) {
		const got = await outcome(page(changed));
		assert.match(got, /^rejected.*titles: no answer/, `the title service gave no answer, and bookPage ${got}`);
	}
	const both = await outcome(page({ cents: down("prices"), reviews: down("reviews") }));
	assert.match(both, /^rejected.*prices: no answer/, `prices and reviews gave no answer, and bookPage ${both}`);
});

test("a book that does not exist is undefined", async () => {
	assert.equal(await page({}, "b404"), undefined, "nothing failed, there is no such book");
});

test("a query that the server refuses is an error", async () => {
	const app = bookshop(working);
	const got = await outcome(bookPage((_query, variables) => ask(app, "{ book { titel } }", variables), "b1"));
	assert.match(got, /^rejected.*titel/, `the server refused the query, and bookPage ${got}`);
});
