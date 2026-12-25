import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { PracticeClient } from "./client.ts";

/** A gate that holds back whoever waits for it. */
type Gate = { readonly opened: Promise<void>; open(): void };
function gate(): Gate {
	const { promise, resolve } = Promise.withResolvers<void>();
	return { opened: promise, open: resolve };
}

/** The server of the practice, with a login that has expired. */
class Practice {
	#valid = "token-2";
	#answers = 0;
	renewals = 0;
	/** The body of every request that was let in or refused, in the order of arrival. */
	readonly arrived: string[] = [];
	/** Answers for these paths are decided, and then held back. */
	readonly held = new Map<string, Gate>();
	renewing: Promise<void> = Promise.resolve();
	renewalError: Error | undefined;

	readonly send = async (request: Request): Promise<Response> => {
		if (++this.#answers > 100) throw new Error("the client asked more than 100 times and does not stop");
		const { pathname } = new URL(request.url);
		const known = request.headers.get("authorization") === `Bearer ${this.#valid}`;
		const text = await request.text();
		this.arrived.push(`${request.method} ${pathname} ${text}`.trim());
		await this.held.get(pathname)?.opened;
		if (!known || pathname === "/payroll") return new Response("who are you?", { status: 401 });
		return new Response(`${pathname} for you`);
	};

	readonly renew = async (): Promise<string> => {
		if (++this.renewals > 100) throw new Error("the client renewed more than 100 times and does not stop");
		await this.renewing;
		if (this.renewalError !== undefined) throw this.renewalError;
		return this.newLogin();
	};

	newLogin(): string {
		this.#valid = crypto.randomUUID();
		return this.#valid;
	}

	/** Waits until so many requests have arrived. */
	async arrivals(count: number): Promise<void> {
		for (let i = 0; i < 1000 && this.arrived.length < count; i++) await turn();
		assert.ok(this.arrived.length >= count, `only ${this.arrived.length} of ${count} requests reached the server`);
	}
}

const ask = (path: string, init?: RequestInit): Request => new Request(new URL(path, "https://practice.example"), init);

async function answer(response: Promise<Response>): Promise<string> {
	const res = await response;
	return `${res.status} ${await res.text()}`;
}

/** Settles long after everything that can move has moved. */
async function longWait(): Promise<string> {
	for (let i = 0; i < 1000; i++) await turn();
	return "still waiting";
}

const TEN = ["calendar", "stock", "notes", "labs", "rooms", "invoices", "staff", "recalls", "xrays", "mail"].map((p) => `/${p}`);

test("a request that meets an expired login gets its real answer", async () => {
	const practice = new Practice();
	const client = new PracticeClient(practice.send, practice.renew, "token-1");
	assert.equal(await answer(client.fetch(ask("/calendar"))), "200 /calendar for you");
	assert.equal(await answer(client.fetch(ask("/stock"))), "200 /stock for you");
	assert.equal(practice.renewals, 1, `renewals for one expired login, got ${practice.renewals}`);
	assert.equal(practice.arrived.length, 3, `calendar twice and stock once, got ${practice.arrived.join(", ")}`);
});

test("what a request carries arrives complete", async () => {
	const practice = new Practice();
	const client = new PracticeClient(practice.send, practice.renew, "token-1");
	const note = ask("/notes", { method: "POST", body: "Bella: stitches out on Friday" });
	assert.equal(await answer(client.fetch(note)), "200 /notes for you");
	assert.equal(practice.arrived.at(-1), "POST /notes Bella: stitches out on Friday");
});

test("headers and bytes arrive as they were", async () => {
	const tries: Request[] = [];
	const send = async (request: Request): Promise<Response> => {
		tries.push(request);
		return new Response(null, { status: tries.length === 1 ? 401 : 204 });
	};
	const client = new PracticeClient(send, async () => "token-2", "token-1");
	const picture = new Uint8Array([0xff, 0xd8, 0xff, 0x00, 0x80]);
	const headers = { "content-type": "image/jpeg", "x-patient": "Bella" };
	await client.fetch(ask("/xrays", { method: "PUT", headers, body: picture }));
	const last = tries.at(-1);
	assert.ok(tries.length === 2 && last !== undefined, `expected two tries, got ${tries.length}`);
	assert.equal(last.method, "PUT");
	assert.equal(last.headers.get("content-type"), "image/jpeg");
	assert.equal(last.headers.get("x-patient"), "Bella");
	assert.deepEqual(new Uint8Array(await last.arrayBuffer()), picture, "the bytes of the picture changed on the way");
});

test("a login that runs out later in the day is renewed too", async () => {
	const practice = new Practice();
	const client = new PracticeClient(practice.send, practice.renew, "token-1");
	for (const [i, path] of ["/calendar", "/stock", "/labs"].entries()) {
		assert.equal(await answer(client.fetch(ask(path))), `200 ${path} for you`, `after login number ${i + 1} ran out`);
		assert.equal(practice.renewals, i + 1, "one renewal for each login that ran out");
		practice.newLogin(); // two hours later, and the client has not heard of it
	}
});

test("ten requests at once need one renewal", async () => {
	const practice = new Practice();
	const renewal = gate();
	practice.renewing = renewal.opened;
	const client = new PracticeClient(practice.send, practice.renew, "token-1");
	const answers = Promise.all(TEN.map((path) => answer(client.fetch(ask(path)))));
	await practice.arrivals(10);
	for (let i = 0; i < 20; i++) await turn();
	renewal.open();
	assert.deepEqual(
		await answers,
		TEN.map((path) => `200 ${path} for you`),
	);
	assert.equal(practice.renewals, 1, `ten requests met one expired login, and the server saw ${practice.renewals} renewals`);
});

test("a refusal that arrives late does not renew again", async () => {
	const practice = new Practice();
	const late = gate();
	practice.held.set("/xrays", late);
	const client = new PracticeClient(practice.send, practice.renew, "token-1");
	const xrays = answer(client.fetch(ask("/xrays")));
	await practice.arrivals(1);
	assert.equal(await answer(client.fetch(ask("/calendar"))), "200 /calendar for you");
	late.open();
	assert.equal(await xrays, "200 /xrays for you");
	assert.equal(practice.renewals, 1, "the login was renewed already when the 401 for /xrays arrived, and it was renewed again");
});

test("an address that refuses a fresh login too gives back its 401", async () => {
	const practice = new Practice();
	const client = new PracticeClient(practice.send, practice.renew, "token-1");
	assert.equal(await answer(client.fetch(ask("/payroll"))), "401 who are you?");
	assert.equal(practice.renewals, 1);
	assert.equal(await answer(client.fetch(ask("/calendar"))), "200 /calendar for you");
});

test("everyone who needed a renewal hears why it failed", async () => {
	const practice = new Practice();
	practice.renewalError = new Error("account closed");
	const renewal = gate();
	practice.renewing = renewal.opened;
	const client = new PracticeClient(practice.send, practice.renew, "token-1");
	const results = Promise.allSettled(TEN.map((path) => client.fetch(ask(path))));
	await practice.arrivals(10);
	for (let i = 0; i < 20; i++) await turn();
	renewal.open();
	for (const [i, result] of (await results).entries()) {
		assert.ok(result.status === "rejected", `${TEN[i]} got an answer, although the renewal failed`);
		assert.equal(result.reason, practice.renewalError, `${TEN[i]} should reject with the error of renew`);
	}
	assert.equal(practice.renewals, 1, `ten requests waited for one renewal, and the server saw ${practice.renewals}`);
	client.signIn(practice.newLogin());
	assert.equal(await answer(client.fetch(ask("/calendar"))), "200 /calendar for you", "after signing in again");
	assert.equal(practice.renewals, 1);
});

test("a renewal that fails is not remembered", async () => {
	const practice = new Practice();
	practice.renewalError = new Error("connection reset");
	const client = new PracticeClient(practice.send, practice.renew, "token-1");
	await assert.rejects(client.fetch(ask("/calendar")), practice.renewalError);
	practice.renewalError = undefined;
	assert.equal(await answer(client.fetch(ask("/calendar"))), "200 /calendar for you", "the connection is back");
});

test("after signing in, nobody waits for a renewal that hangs", async () => {
	const practice = new Practice();
	practice.renewing = gate().opened;
	const client = new PracticeClient(practice.send, practice.renew, "token-1");
	void client.fetch(ask("/calendar"));
	await practice.arrivals(1);
	for (let i = 0; i < 20; i++) await turn();
	client.signIn(practice.newLogin());
	const stock = answer(client.fetch(ask("/stock")));
	assert.equal(await Promise.race([stock, longWait()]), "200 /stock for you");
});

test("a slow renewal does not replace the login that the user typed", async () => {
	const practice = new Practice();
	const slow = gate();
	const older = practice.newLogin();
	const renew = async (): Promise<string> => {
		await slow.opened;
		return older;
	};
	const client = new PracticeClient(practice.send, renew, "token-1");
	const calendar = answer(client.fetch(ask("/calendar")));
	await practice.arrivals(1);
	for (let i = 0; i < 20; i++) await turn();
	client.signIn(practice.newLogin());
	slow.open();
	assert.equal(await calendar, "200 /calendar for you", "the request that was waiting");
	const sent = practice.arrived.length;
	assert.equal(await answer(client.fetch(ask("/stock"))), "200 /stock for you");
	assert.equal(practice.arrived.length, sent + 1, "the typed login is good, so /stock is sent once");
});

test("the typed login expires too, and an older renewal still hangs", async () => {
	const practice = new Practice();
	let calls = 0;
	const renew = (): Promise<string> => (++calls === 1 ? Promise.withResolvers<string>().promise : practice.renew());
	const client = new PracticeClient(practice.send, renew, "token-1");
	void client.fetch(ask("/calendar"));
	await practice.arrivals(1);
	for (let i = 0; i < 20; i++) await turn();
	client.signIn(practice.newLogin());
	const stock = answer(client.fetch(ask("/stock")));
	assert.equal(await Promise.race([stock, longWait()]), "200 /stock for you", "/stock waits for a renewal that it does not need");
	practice.newLogin(); // two hours later
	const labs = answer(client.fetch(ask("/labs")));
	assert.equal(await Promise.race([labs, longWait()]), "200 /labs for you", "/labs waits for the renewal of another login");
	assert.equal(calls, 2, "one renewal for each of the two logins that expired");
});

for (const end of ["succeeds", "fails"]) {
	test(`an older renewal that ${end} late does not bring a second one for the next login`, async () => {
		const practice = new Practice();
		const [first, second] = [gate(), gate()];
		const older = practice.newLogin();
		let calls = 0;
		const renew = async (): Promise<string> => {
			if (++calls > 1) {
				await second.opened;
				return practice.newLogin();
			}
			await first.opened;
			if (end === "fails") throw new Error("connection reset");
			return older;
		};
		const client = new PracticeClient(practice.send, renew, "token-1");
		const calendar = client.fetch(ask("/calendar")).catch(() => undefined);
		await practice.arrivals(1);
		for (let i = 0; i < 20; i++) await turn();
		client.signIn(practice.newLogin());
		practice.newLogin(); // two hours later, the typed login has expired too
		const stock = answer(client.fetch(ask("/stock")));
		await practice.arrivals(2);
		for (let i = 0; i < 20; i++) await turn();
		first.open();
		for (let i = 0; i < 20; i++) await turn();
		const labs = answer(client.fetch(ask("/labs")));
		await practice.arrivals(3);
		for (let i = 0; i < 20; i++) await turn();
		second.open();
		assert.deepEqual(await Promise.all([stock, labs]), ["200 /stock for you", "200 /labs for you"]);
		// The header leaves open what /calendar gets here. It only has to come to an end.
		await calendar;
		assert.equal(calls, 2, "two logins expired, so there are two renewals. One more, and the server locks the account");
	});
}
