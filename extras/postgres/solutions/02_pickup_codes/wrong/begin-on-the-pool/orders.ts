// Wrong: every pool.query may get another connection, and BEGIN holds for only one of them
// Caught by: ten orders at the same time do not disturb each other
import type { Pool } from "pg";

export interface Order {
	customer: string;
	lines: { cake: string; pieces: number }[];
}

/** Stores an order and returns its pickup code. newCode makes up a code, which may be taken. */
export async function placeOrder(pool: Pool, order: Order, newCode: () => string): Promise<string> {
	try {
		await pool.query("BEGIN");
		const { rows } = await pool.query<{ id: string }>("INSERT INTO orders (customer) VALUES ($1) RETURNING id", [order.customer]);
		const id = rows[0]!.id;
		for (const { cake, pieces } of order.lines) {
			await pool.query("INSERT INTO order_lines (order_id, cake, pieces) VALUES ($1, $2, $3)", [id, cake, pieces]);
		}
		const code = await takeCode(pool, id, newCode);
		await pool.query("COMMIT");
		return code;
	} catch (err) {
		await pool.query("ROLLBACK").catch(() => {});
		throw err;
	}
}

async function takeCode(pool: Pool, orderId: string, newCode: () => string): Promise<string> {
	for (let tries = 0; tries < 10; tries++) {
		const code = newCode();
		const { rowCount } = await pool.query("INSERT INTO pickup_codes (code, order_id) VALUES ($1, $2) ON CONFLICT (code) DO NOTHING", [
			code,
			orderId,
		]);
		if (rowCount === 1) return code;
	}
	throw new Error("ten pickup codes in a row were taken");
}
