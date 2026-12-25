// Sound: locks the table of the codes, and looks for one that is free
import type { Pool, PoolClient } from "pg";

export interface Order {
	customer: string;
	lines: { cake: string; pieces: number }[];
}

export async function placeOrder(pool: Pool, order: Order, newCode: () => string): Promise<string> {
	const client = await pool.connect();
	let broken = false;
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
		await client.query("ROLLBACK").catch(() => {
			broken = true;
		});
		throw err;
	} finally {
		client.release(broken);
	}
}

async function takeCode(client: PoolClient, orderId: string, newCode: () => string): Promise<string> {
	await client.query("LOCK TABLE pickup_codes"); // nobody else can take a code until COMMIT
	for (let tries = 0; tries < 10; tries++) {
		const code = newCode();
		const { rows } = await client.query("SELECT 1 FROM pickup_codes WHERE code = $1", [code]);
		if (rows.length > 0) continue;
		await client.query("INSERT INTO pickup_codes (code, order_id) VALUES ($1, $2)", [code, orderId]);
		return code;
	}
	throw new Error("ten pickup codes in a row were taken");
}
