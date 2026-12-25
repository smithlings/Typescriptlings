// A bakery takes orders for cakes on its website. Each order gets a short pickup code, such as
// K7, which the customer says at the counter. No two orders may have the same one, so when a
// code is taken, the program makes up another.
//
// The code below did this for years with SQLite, and a colleague has moved it to Postgres.
// It worked, until the first code that was taken. The tables, as the tests create them:
//
//	CREATE TABLE orders (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, customer text NOT NULL);
//	CREATE TABLE order_lines (
//		order_id bigint NOT NULL REFERENCES orders,
//		cake     text NOT NULL,
//		pieces   int  NOT NULL CONSTRAINT at_least_one CHECK (pieces > 0)
//	);
//	CREATE TABLE pickup_codes (
//		code     text CONSTRAINT code_is_free PRIMARY KEY CONSTRAINT capital_letters CHECK (code = upper(code)),
//		order_id bigint NOT NULL REFERENCES orders
//	);
//
// The README of the pack (extras/postgres/README.md) says how pg reports an error.
//
// Ask yourself: In which state is the transaction after a statement has failed?
//
// Done when:
//  - `placeOrder` stores an `Order`, its lines and a pickup code, and returns the code. When a
//    code is taken, it asks `newCode` for the next one, also when another order takes it at the
//    same moment. When ten codes are taken, it gives up with an error.
//  - Any other error ends the order at once, and the caller gets that error.
//  - An order that failed leaves nothing behind. Nobody ever sees an order without its code.
//  - The connection goes back to the pool, and the next order can use it.
import { DatabaseError, type Pool, type PoolClient } from "pg";

export interface Order {
	customer: string;
	lines: { cake: string; pieces: number }[];
}

/** Stores an order and returns its pickup code. newCode makes up a code, which may be taken. */
export async function placeOrder(pool: Pool, order: Order, newCode: () => string): Promise<string> {
	const client = await pool.connect();
	try {
		await client.query("BEGIN");
		const { rows } = await client.query<{ id: string }>("INSERT INTO orders (customer) VALUES ($1) RETURNING id", [order.customer]);
		const id = rows[0]!.id;
		for (const { cake, pieces } of order.lines) {
			await client.query("INSERT INTO order_lines (order_id, cake, pieces) VALUES ($1, $2, $3)", [id, cake, pieces]);
		}
		const code = await takeCode(client, id, newCode);
		await client.query("COMMIT");
		return code;
	} catch (err) {
		// When the connection is broken, this fails as well, and the first error says more.
		await client.query("ROLLBACK").catch(() => {});
		throw err;
	} finally {
		client.release();
	}
}

/** After an error, Postgres takes only a rollback. Going back to a savepoint keeps what came before it. */
async function takeCode(client: PoolClient, orderId: string, newCode: () => string): Promise<string> {
	for (let tries = 0; tries < 10; tries++) {
		const code = newCode();
		await client.query("SAVEPOINT before_the_code");
		try {
			await client.query("INSERT INTO pickup_codes (code, order_id) VALUES ($1, $2)", [code, orderId]);
			return code;
		} catch (err) {
			if (!isTaken(err)) throw err;
			await client.query("ROLLBACK TO SAVEPOINT before_the_code");
		}
	}
	throw new Error("ten pickup codes in a row were taken");
}

const isTaken = (err: unknown): boolean => err instanceof DatabaseError && err.constraint === "code_is_free";
