import assert from "node:assert/strict";
import { test } from "node:test";
import { NotFoundError, type Order, orderApp, type Store } from "./orders.ts";

const store: Store = {
	get: async (id) => {
		if (id === "o1") return { id: "o1", total: 4200 } satisfies Order;
		if (id === "o42") throw new Error("connection to db.internal refused");
		throw new NotFoundError(`no order ${id}`);
	},
};

function setup(): { app: ReturnType<typeof orderApp>; logged: Error[] } {
	const logged: Error[] = [];
	return { app: orderApp(store, (err) => logged.push(err)), logged };
}

test("an existing order is returned", async () => {
	const res = await setup().app.request("/orders/o1");
	assert.equal(res.status, 200);
	assert.deepEqual(await res.json(), { id: "o1", total: 4200 });
});

test("a missing order is a 404 and is not logged", async () => {
	const { app, logged } = setup();
	for (const id of ["o7", "o999"]) {
		const res = await app.request(`/orders/${id}`);
		assert.equal(res.status, 404, `GET /orders/${id}, which does not exist, answered ${res.status}`);
		assert.deepEqual(await res.json(), { error: "order not found" });
	}
	assert.equal(logged.length, 0);
});

test("a store outage is a 500 whose log says what went wrong", async () => {
	const { app, logged } = setup();
	const res = await app.request("/orders/o42");
	assert.equal(res.status, 500);
	assert.equal((await res.text()).includes("db.internal"), false);
	assert.equal(logged.length, 1);
	const err = logged[0]!;
	assert.equal(err.message, "load order o42");
	assert.ok(err.cause instanceof Error, `the logged error has no underlying reason, only ${JSON.stringify(err.message)}`);
	assert.equal(err.cause.message, "connection to db.internal refused");
});
