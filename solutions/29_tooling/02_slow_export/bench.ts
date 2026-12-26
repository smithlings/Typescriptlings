// A synthetic busy day: 20,000 customers and 30,000 orders, made up here.
// Run with: node bench.ts
import { type Customer, exportCsv, type Order } from "./export.ts";

const customers: Customer[] = Array.from({ length: 20000 }, (_, i) => ({ id: 1000 + i, name: `Customer ${i}, Ltd.` }));
const notes = ["", "leave at the door", 'say "hi"', "fragile, handle with care"];
const orders: Order[] = Array.from({ length: 30000 }, (_, i) => ({
	id: `ord_${i}`,
	customerId: 1000 + ((i * 7919) % 20000),
	placedAt: new Date(Date.UTC(2026, 2, 1 + (i % 28), i % 24)),
	cents: 100 + ((i * 37) % 90000),
	note: notes[i % notes.length]!,
}));

const start = performance.now();
const csv = exportCsv(customers, orders);
console.log(`${orders.length} orders, ${csv.length} bytes, ${Math.round(performance.now() - start)} ms`);
