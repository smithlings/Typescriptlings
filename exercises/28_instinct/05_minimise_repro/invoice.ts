// I AM NOT DONE

// buildInvoices crashes on last night's orders. In a file this size,
// reading for the cause is slow. Shrink the file instead: delete one
// function, branch, field or step at a time and rerun. If the crash
// survives, the cut was safe. If it vanishes, undo: that code is part of
// the cause. What is left is a reproduction you can read at a glance and
// paste into a bug report. Do not fix the crash, and keep the export.
//
// Done when: invoice.ts holds 20 lines of code or fewer (comments and blank
// lines do not count), and `buildInvoices` still throws the same TypeError
// on the orders in the test.
export interface OrderLine {
	sku: string;
	quantity: number;
}

export interface Order {
	id: string;
	customer: string;
	country: string;
	lines: OrderLine[];
	coupon?: string;
}

interface Product {
	sku: string;
	name: string;
	cents: number;
	taxable: boolean;
}

interface PricedLine {
	product: Product;
	quantity: number;
}

export interface Invoice {
	orderId: string;
	customer: string;
	lines: string[];
	subtotal: string;
	tax: string;
	total: string;
}

const PRODUCTS: Product[] = [
	{ sku: "mug", name: "Mug", cents: 1200, taxable: true },
	{ sku: "tee", name: "T-shirt", cents: 2500, taxable: true },
	{ sku: "ebook", name: "E-book", cents: 900, taxable: false },
	{ sku: "gift-card", name: "Gift wrap", cents: 300, taxable: true },
];

const CATALOG = new Map(PRODUCTS.map((p) => [p.sku, p]));

const BUNDLES: Record<string, string[]> = {
	"starter-kit": ["mug", "tee"],
	"gift-set": ["mug", "gift-wrap"],
};

const TAX_RATES: Record<string, number> = { DE: 0.19, FR: 0.2, NL: 0.21 };

const COUPONS: Record<string, number> = { WELCOME10: 0.1, LOYAL20: 0.2 };

function formatCents(cents: number): string {
	const sign = cents < 0 ? "-" : "";
	const abs = Math.abs(Math.round(cents));
	return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")} EUR`;
}

function validate(order: Order): void {
	if (order.id.trim() === "") throw new Error("order without id");
	if (order.lines.length === 0) throw new Error(`order ${order.id} has no lines`);
	for (const line of order.lines) {
		if (!Number.isInteger(line.quantity) || line.quantity < 1) {
			throw new Error(`order ${order.id}: bad quantity ${line.quantity} for ${line.sku}`);
		}
	}
}

function expandBundles(lines: OrderLine[]): OrderLine[] {
	const out: OrderLine[] = [];
	for (const line of lines) {
		const parts = BUNDLES[line.sku];
		if (parts === undefined) {
			out.push(line);
			continue;
		}
		for (const sku of parts) out.push({ sku, quantity: line.quantity });
	}
	return out;
}

function price(lines: OrderLine[]): PricedLine[] {
	return lines.map((line) => ({ product: CATALOG.get(line.sku) as Product, quantity: line.quantity }));
}

function mergeSameProduct(lines: PricedLine[]): PricedLine[] {
	const merged = new Map<string, PricedLine>();
	lines.forEach((line, index) => {
		const key = line.product?.sku ?? `#${index}`;
		const seen = merged.get(key);
		if (seen) seen.quantity += line.quantity;
		else merged.set(key, { ...line });
	});
	return [...merged.values()];
}

function subtotal(lines: PricedLine[]): number {
	return lines.reduce((sum, line) => sum + line.product.cents * line.quantity, 0);
}

function taxFor(order: Order, lines: PricedLine[], discount: number): number {
	const rate = TAX_RATES[order.country] ?? 0;
	const taxable = lines.filter((l) => l.product?.taxable).reduce((s, l) => s + (l.product?.cents ?? 0) * l.quantity, 0);
	return taxable * (1 - discount) * rate;
}

function discountFor(order: Order): number {
	if (order.coupon === undefined) return 0;
	const rate = COUPONS[order.coupon.toUpperCase()];
	if (rate === undefined) throw new Error(`order ${order.id}: unknown coupon ${order.coupon}`);
	return rate;
}

function describe(lines: PricedLine[]): string[] {
	return lines.map((l) => `${l.quantity} x ${l.product?.name ?? "?"}`).sort((a, b) => a.localeCompare(b));
}

export function buildInvoices(orders: Order[]): Invoice[] {
	const sorted = [...orders].sort((a, b) => a.id.localeCompare(b.id));
	return sorted.map((order) => {
		validate(order);
		const lines = mergeSameProduct(price(expandBundles(order.lines)));
		const discount = discountFor(order);
		const tax = taxFor(order, lines, discount);
		const net = subtotal(lines) * (1 - discount);
		return {
			orderId: order.id,
			customer: order.customer,
			lines: describe(lines),
			subtotal: formatCents(net),
			tax: formatCents(tax),
			total: formatCents(net + tax),
		};
	});
}
