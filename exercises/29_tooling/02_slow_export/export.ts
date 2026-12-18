// I AM NOT DONE

// The nightly CSV export of the day's orders gets slower every month,
// and the team has three guesses about why. Guesses are cheap; measure
// instead. bench.ts runs `exportCsv` on a synthetic day of orders (made up
// in bench.ts, sized like a busy day), so you can time it and look inside:
//
//	node bench.ts
//
// Run it in a way that records where the time goes, function by function,
// and read the result. The numbers come from your machine, not a real
// server, but the hot function stands out by a wide margin on any of them.
//
// Done when: `exportCsv` still writes the same CSV, and a file named
// ANSWER next to this one holds the name of the function in this file
// that takes the most time on its own (self time) during `node bench.ts`.

export interface Customer {
	id: number;
	name: string;
}

export interface Order {
	id: string;
	customerId: number;
	placedAt: Date;
	cents: number;
	note: string;
}

const dateFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", dateStyle: "short" });

export function formatDate(d: Date): string {
	return dateFormat.format(d);
}

export function formatMoney(cents: number): string {
	return (cents / 100).toFixed(2);
}

export function escapeField(value: string): string {
	return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function customerName(customers: readonly Customer[], id: number): string {
	for (const c of customers) {
		if (c.id === id) return c.name;
	}
	return "unknown";
}

export function exportCsv(customers: readonly Customer[], orders: readonly Order[]): string {
	const lines = ["order,customer,date,amount,note"];
	for (const o of orders) {
		const fields = [o.id, customerName(customers, o.customerId), formatDate(o.placedAt), formatMoney(o.cents), o.note];
		lines.push(fields.map(escapeField).join(","));
	}
	return `${lines.join("\n")}\n`;
}
