// Wrong: takes every error for a code that is taken
// Caught by: another error of the code reaches the caller at once
import type { Pool, PoolClient } from "pg";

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
		} catch {
			await client.query("ROLLBACK TO SAVEPOINT before_the_code");
		}
	}
	throw new Error("ten pickup codes in a row were taken");
}
