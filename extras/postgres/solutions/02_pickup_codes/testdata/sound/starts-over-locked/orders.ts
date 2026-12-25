// Sound: locks the codes, and the whole transaction runs again with the next one
import { DatabaseError, type Pool } from "pg";

export interface Order {
	customer: string;
	lines: { cake: string; pieces: number }[];
}

/** Stores an order and returns its pickup code. newCode makes up a code, which may be taken. */
export async function placeOrder(pool: Pool, order: Order, newCode: () => string): Promise<string> {
	for (let tries = 0; tries < 10; tries++) {
		try {
			return await tryOrder(pool, order, newCode());
		} catch (err) {
			if (!isTaken(err)) throw err;
		}
	}
	throw new Error("ten pickup codes in a row were taken");
}

async function tryOrder(pool: Pool, order: Order, code: string): Promise<string> {
	const client = await pool.connect();
	try {
		await client.query("BEGIN");
		await client.query("LOCK TABLE pickup_codes IN ACCESS EXCLUSIVE MODE");
		const { rows } = await client.query<{ id: string }>("INSERT INTO orders (customer) VALUES ($1) RETURNING id", [order.customer]);
		const id = rows[0]!.id;
		for (const { cake, pieces } of order.lines) {
			await client.query("INSERT INTO order_lines (order_id, cake, pieces) VALUES ($1, $2, $3)", [id, cake, pieces]);
		}
		await client.query("INSERT INTO pickup_codes (code, order_id) VALUES ($1, $2)", [code, id]);
		await client.query("COMMIT");
		return code;
	} catch (err) {
		await client.query("ROLLBACK").catch(() => {});
		throw err;
	} finally {
		client.release();
	}
}

const isTaken = (err: unknown): boolean => err instanceof DatabaseError && err.constraint === "code_is_free";
