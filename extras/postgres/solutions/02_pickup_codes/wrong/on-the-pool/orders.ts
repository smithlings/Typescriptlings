// Wrong: the code goes in on another connection, which cannot see the order yet
// Caught by: an order is stored with its lines and its code
import { DatabaseError, type Pool } from "pg";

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
		const code = await takeCode(pool, id, newCode);
		await client.query("COMMIT");
		return code;
	} catch (err) {
		await client.query("ROLLBACK").catch(() => {});
		throw err;
	} finally {
		client.release();
	}
}

async function takeCode(pool: Pool, orderId: string, newCode: () => string): Promise<string> {
	for (let tries = 0; tries < 10; tries++) {
		const code = newCode();
		try {
			await pool.query("INSERT INTO pickup_codes (code, order_id) VALUES ($1, $2)", [code, orderId]);
			return code;
		} catch (err) {
			if (!isTaken(err)) throw err;
		}
	}
	throw new Error("ten pickup codes in a row were taken");
}

const isTaken = (err: unknown): boolean => err instanceof DatabaseError && err.constraint === "code_is_free";
