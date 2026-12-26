import assert from "node:assert/strict";
import { test } from "node:test";
import { report } from "./report.ts";

const log = ["GET /api/orders 200 12", "GET /api/orders 503 340", "GET /health 200 1", "garbage", "GET /api/orders 200 15"];

test("each path gets a count and an error rate", () => {
	assert.deepEqual(report(log, "en-US"), ["/api/orders: 3 requests, 33.3% errors", "/health: 1 requests, 0% errors"]);
});

test("the error rate follows the reader's locale", () => {
	assert.deepEqual(report(log, "de-DE"), ["/api/orders: 3 requests, 33,3 % errors", "/health: 1 requests, 0 % errors"]);
});
