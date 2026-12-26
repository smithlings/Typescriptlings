import assert from "node:assert/strict";
import { test } from "node:test";
import { PaymentsGateway } from "./gateway.ts";
import { HttpClient } from "./http.ts";
import { captureAll } from "./job.ts";

/** The shop, with a payments API that answers with these statuses and repeats the last one. */
function shop(...statuses: number[]) {
	const requests: string[] = [];
	const mails: string[] = [];
	const http = new HttpClient(async (path) => {
		requests.push(path);
		return statuses[requests.length - 1] ?? statuses.at(-1) ?? 200;
	});
	const mail = async (id: string): Promise<void> => {
		mails.push(id);
	};
	return { requests, mails, mail, gateway: new PaymentsGateway(http) };
}

test("a payments API that is down gets 3 requests per payment", async () => {
	const { gateway, mail, mails, requests } = shop(503);
	assert.deepEqual(await captureAll(gateway, mail, ["pay_1"]), { done: [], failed: ["pay_1"] });
	assert.equal(requests.length, 3, `${requests.length} requests for one payment that cannot be collected now`);
	assert.deepEqual(mails, [], "a receipt was mailed for a payment that was not collected");
});

test("a payment that fails twice and then succeeds is finished", async () => {
	const { gateway, mail, mails, requests } = shop(503, 503, 200);
	assert.deepEqual(await captureAll(gateway, mail, ["pay_2"]), { done: ["pay_2"], failed: [] });
	assert.equal(requests.length, 3);
	assert.deepEqual(mails, ["pay_2"]);
});

test("a charge is requested once, even when the API answers 503", async () => {
	const { gateway, requests } = shop(503);
	await assert.rejects(gateway.charge("cus_1", 500), /503/);
	assert.equal(
		requests.length,
		1,
		`${requests.length} requests: if the first one did charge and only its answer was lost, the customer pays again`,
	);
});

test("a receipt is mailed once, even when the mail server reports an error", async () => {
	const { gateway, requests } = shop(200);
	const mails: string[] = [];
	const result = await captureAll(
		gateway,
		async (id) => {
			mails.push(id);
			throw new Error("connection lost after sending");
		},
		["pay_4"],
	);
	assert.deepEqual(mails, ["pay_4"], `the customer got ${mails.length} receipts for one payment`);
	assert.equal(requests.length, 1, "the payment was collected at the first request");
	assert.deepEqual(result, { done: [], failed: ["pay_4"] }, "nobody will look into a mail that failed unless its payment is in failed");
});
