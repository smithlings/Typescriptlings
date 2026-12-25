import assert from "node:assert/strict";
import { test } from "node:test";
import { inspect } from "node:util";
import { Hono } from "hono";
import { ConflictError, NotFoundError, withErrors } from "./errors.ts";

function setup(): { app: Hono; logged: unknown[] } {
	const logged: unknown[] = [];
	const app = new Hono();
	app.get("/users/:id", () => {
		throw new NotFoundError("user u9 not found");
	});
	app.post("/users", () => {
		throw new ConflictError("email already registered");
	});
	app.get("/report", () => {
		throw new Error("connect postgres://admin:hunter2@db.example.com failed");
	});
	return { app: withErrors(app, (err) => logged.push(err)), logged };
}

test("domain errors become their status codes and are not logged", async () => {
	const { app, logged } = setup();
	const missing = await app.request("/users/u9");
	assert.equal(missing.status, 404);
	assert.deepEqual(await missing.json(), { error: "user u9 not found" });
	const taken = await app.request("/users", { method: "POST" });
	assert.equal(taken.status, 409);
	assert.deepEqual(await taken.json(), { error: "email already registered" });
	assert.equal(logged.length, 0);
});

test("an unexpected error is a 500 that leaks nothing, logged once", async () => {
	const { app, logged } = setup();
	const res = await app.request("/report");
	assert.equal(res.status, 500);
	const body = await res.text();
	assert.equal(body.includes("hunter2"), false, "the error message went to the client, password and all");
	assert.equal(logged.length, 1);
	assert.match(inspect(logged[0]), /connect postgres/, "the log does not say what went wrong, so nobody can find out why /report failed");
});
