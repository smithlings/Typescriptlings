// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { PracticeClient } from "../client.ts";

const settle = async (): Promise<void> => {
	for (let i = 0; i < 50; i++) await turn();
};
const ask = (): Request => new Request("https://practice.example/x");
function server() {
	const s = { valid: "typed-0", renewals: [] as PromiseWithResolvers<string>[] };
	const send = async (r: Request): Promise<Response> =>
		new Response(null, { status: r.headers.get("authorization") === `Bearer ${s.valid}` ? 200 : 401 });
	const renew = (): Promise<string> => {
		const p = Promise.withResolvers<string>();
		s.renewals.push(p);
		return p.promise;
	};
	return { s, client: new PracticeClient(send, renew, "token-1") };
}
test("probe: the typed login runs out while the old renewal still hangs (waits_for_the_renewal_of_an_older_login)", async () => {
	const { s, client } = server();
	void client.fetch(ask()).catch(() => {});
	await settle();
	s.valid = "typed-1";
	client.signIn("typed-1");
	assert.equal((await client.fetch(ask())).status, 200);
	s.valid = "typed-2";
	const later = client.fetch(ask());
	await settle();
	assert.equal(s.renewals.length, 2, "the typed login has expired, and nobody asks for a new one");
	s.renewals[1]?.resolve("typed-2");
	assert.equal((await later).status, 200);
});
test("probe: the old renewal ends while a newer one is under way (an_old_renewal_clears_the_new_one)", async () => {
	const { s, client } = server();
	const first = client.fetch(ask()).catch(() => {});
	await settle();
	s.valid = "typed-1";
	client.signIn("typed-1");
	s.valid = "typed-2";
	const a = client.fetch(ask());
	await settle();
	s.renewals[0]?.resolve("dead");
	await settle();
	const b = client.fetch(ask());
	await settle();
	assert.equal(s.renewals.length, 2, "one renewal for token-1 and one for typed-1");
	s.renewals[1]?.resolve("typed-2");
	assert.deepEqual([(await a).status, (await b).status], [200, 200]);
	await first;
});
