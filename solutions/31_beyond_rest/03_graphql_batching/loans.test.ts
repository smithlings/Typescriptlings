import assert from "node:assert/strict";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { ask as send } from "../_kit/graphql.ts";
import { createApp, type MemberRow, type Store } from "./loans.ts";

/** Sends a query, and gives up when no answer comes. */
async function ask(...question: Parameters<typeof send>): Promise<Response> {
	const answered = new AbortController();
	const tooLong = sleep(5000, undefined, { signal: answered.signal }).then(() =>
		assert.fail("no answer came: does every load end, also for an id without a row, and when the store fails?"),
	);
	try {
		return await Promise.race([send(...question), tooLong]);
	} finally {
		answered.abort();
		tooLong.catch(() => {}); // the end of the clock is not an error
	}
}

/** 30 loans of 10 members. m1 to m9 were brought in by m0, and m0 by m1. */
function library(changed: Partial<Store> = {}) {
	const calls: { ids: readonly string[]; viewer: string }[] = [];
	const store: Store = {
		loans: async () => Array.from({ length: 30 }, (_, i) => ({ title: `Book ${i}`, memberId: `m${i % 10}` })),
		async members(ids, viewer) {
			calls.push({ ids, viewer });
			const rows = Array.from({ length: 10 }, (_, i): MemberRow => {
				const id = `m${i}`;
				return { id, name: `Name ${i}`, phone: viewer === id ? `555-${i}` : null, sponsorId: i === 0 ? "m1" : "m0" };
			});
			return rows.filter((row) => ids.includes(row.id)).reverse();
		},
		...changed,
	};
	return { app: createApp(store), calls };
}

interface Member {
	name: string;
	phone?: string | null;
	sponsor?: Member | null;
}

async function loansFor(answer: Promise<Response>): Promise<{ title: string; borrower: Member | null }[]> {
	const body = (await (await answer).json()) as {
		data: { loans: { title: string; borrower: Member | null }[] };
		errors?: { message: string }[];
	};
	if (body.errors !== undefined) assert.fail(`the server answered: ${body.errors[0]?.message}`);
	return body.data.loans;
}

test("30 loans with their borrowers need one call for members", async () => {
	const { app, calls } = library();
	const loans = await loansFor(ask(app, "{ loans { title borrower { name } } }"));
	loans.forEach((loan, i) => {
		assert.equal(loan.borrower?.name, `Name ${i % 10}`, `${loan.title} belongs to member m${i % 10}`);
	});
	assert.equal(loans.length, 30);
	assert.equal(calls.length, 1, `one page of loans asked the database for members ${calls.length} times`);
	assert.equal(calls[0]?.ids.length, 10, `the loans belong to 10 members, and the call asked for ${calls[0]?.ids.length} ids`);
});

test("the sponsors of the borrowers need one more", async () => {
	const { app, calls } = library();
	const loans = await loansFor(ask(app, "{ loans { title borrower { name sponsor { name } } } }"));
	assert.deepEqual(loans[0]?.borrower, { name: "Name 0", sponsor: { name: "Name 1" } });
	assert.deepEqual(loans[7]?.borrower, { name: "Name 7", sponsor: { name: "Name 0" } });
	assert.ok(calls.length <= 2, `borrowers and sponsors are two calls at most, and it was ${calls.length}`);
});

test("everybody sees their own phone number and no other", async () => {
	const { app } = library();
	const phones = async (id: string) => {
		const loans = await loansFor(ask(app, "{ loans { title borrower { name phone } } }", {}, { "x-member": id }));
		return [...new Set(loans.map((loan) => loan.borrower?.phone).filter((phone) => phone !== null))];
	};
	assert.deepEqual(
		await Promise.all([phones("m3"), phones("m4")]),
		[["555-3"], ["555-4"]],
		"m3 and m4 asked at the same time, and each may see one number",
	);
	assert.deepEqual(await phones("m5"), ["555-5"], "m5 asked later, and may see one number");
	assert.deepEqual(await phones("m3"), ["555-3"], "m3 came back, and may see one number");
});

test("a query without members asks for none", async () => {
	const { app, calls } = library();
	assert.equal((await loansFor(ask(app, "{ loans { title } }"))).length, 30);
	assert.equal(calls.length, 0, "the query wants only titles");
});

test("a borrower who has left the library is null, and the others stay in place", async () => {
	const loans = async () => ["m2", "gone", "m1"].map((memberId) => ({ title: `Book of ${memberId}`, memberId }));
	const { app } = library({ loans });
	assert.deepEqual(await loansFor(ask(app, "{ loans { title borrower { name } } }")), [
		{ title: "Book of m2", borrower: { name: "Name 2" } },
		{ title: "Book of gone", borrower: null },
		{ title: "Book of m1", borrower: { name: "Name 1" } },
	]);
});

test("an id that comes while a batch is on its way gets the next one", async () => {
	const waiting: (() => void)[] = [];
	let lists = 0;
	const { app } = library({
		async loans() {
			lists += 1;
			if (lists === 1) return [{ title: "Book 1", memberId: "m1" }];
			await new Promise<void>((done) => waiting.push(done));
			return [{ title: "Book 2", memberId: "m2" }];
		},
		async members(ids) {
			const asked = [...ids];
			for (const done of waiting.splice(0)) done(); // now the second list arrives
			await sleep(20);
			return asked.map((id) => ({ id, name: `Name of ${id}`, phone: null, sponsorId: null }));
		},
	});
	const res = await ask(app, "{ first: loans { borrower { name } } second: loans { borrower { name } } }");
	assert.deepEqual(
		await res.json(),
		{
			data: { first: [{ borrower: { name: "Name of m1" } }], second: [{ borrower: { name: "Name of m2" } }] },
		},
		"the call for m1 had left when somebody asked for m2, so m2 needs a call of its own",
	);
});

test("the next request asks the store again", async () => {
	let phone: string | null = "555-1";
	const { app } = library({
		loans: async () => [{ title: "Book 1", memberId: "m1" }],
		members: async (ids) => ids.map((id) => ({ id, name: "Ada", phone, sponsorId: null })),
	});
	const seen = async () =>
		(await loansFor(ask(app, "{ loans { title borrower { name phone } } }", {}, { "x-member": "m1" })))[0]?.borrower?.phone;
	assert.equal(await seen(), "555-1");
	phone = null;
	assert.equal(await seen(), null, "the store does not show this number any more");
});

test("a database that fails is an error in the answer", async () => {
	const members = async (): Promise<never> => {
		throw new Error("the database is closed");
	};
	const { app } = library({ members });
	const res = await ask(app, "{ loans { title borrower { name } } }");
	assert.match(await res.text(), /the database is closed/);
});
