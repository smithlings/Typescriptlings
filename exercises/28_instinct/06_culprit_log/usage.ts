// I AM NOT DONE

// Billing says some customers were undercharged for December, and not by
// a round number. buildStatements runs a long pipeline, and in a file this
// long, editing at random costs an hour. Keep a log instead: before each
// change, write what you think is wrong, how you will test it, and what
// happened. It shows which ideas you have already ruled out, and it makes a
// handover readable. Then name the function where the bug lives.
//
// Done when: ANSWER holds the name of the function that causes the wrong
// totals (just the name, on the first line), `buildStatements` gives the
// right statements, and LOG.md has at least 3 entries, each with Hypothesis,
// Test, Result and Dead ends filled in. The test checks only the log's
// shape: it cannot tell an honest entry from filler. Compare yours with the
// reference log in solutions/ afterwards.

/**
 * One line of the usage feed, comma separated:
 * `evt_0001,2026-12-01T09:00:00Z,acme,api_calls,1200`.
 * Retried deliveries repeat a line with the same event id.
 */
export interface UsageEvent {
	id: string;
	at: Date;
	customer: string;
	meter: Meter;
	units: number;
}

export type Meter = "api_calls" | "storage_gb" | "seats";

export interface Tier {
	/** Units up to and including this count are billed at centsPerUnit. */
	upTo: number;
	centsPerUnit: number;
}

export interface Plan {
	name: string;
	tiers: Record<Meter, Tier[]>;
	minimumCents: number;
}

export interface Customer {
	id: string;
	name: string;
	plan: string;
	creditCents: number;
}

export interface StatementLine {
	meter: Meter;
	units: number;
	cents: number;
}

export interface Statement {
	customer: string;
	period: string;
	lines: StatementLine[];
	subtotalCents: number;
	creditCents: number;
	totalCents: number;
}

export class FeedError extends Error {
	readonly line: number;

	constructor(line: number, message: string) {
		super(`usage feed line ${line}: ${message}`);
		this.name = "FeedError";
		this.line = line;
	}
}

const METERS: readonly Meter[] = ["api_calls", "storage_gb", "seats"];

function isMeter(value: string): value is Meter {
	return (METERS as readonly string[]).includes(value);
}

// ---------------------------------------------------------------- parsing

export function parseLine(text: string, lineNo: number): UsageEvent {
	const fields = text.split(",").map((f) => f.trim());
	if (fields.length !== 5) {
		throw new FeedError(lineNo, `want 5 fields, got ${fields.length}`);
	}
	const [id = "", at = "", customer = "", meter = "", units = ""] = fields;
	if (!/^evt_\d+$/.test(id)) throw new FeedError(lineNo, `bad event id ${JSON.stringify(id)}`);
	const when = new Date(at);
	if (Number.isNaN(when.getTime())) throw new FeedError(lineNo, `bad time ${JSON.stringify(at)}`);
	if (customer === "") throw new FeedError(lineNo, "no customer");
	if (!isMeter(meter)) throw new FeedError(lineNo, `unknown meter ${JSON.stringify(meter)}`);
	const count = Number(units);
	if (!Number.isInteger(count) || count < 0) {
		throw new FeedError(lineNo, `bad units ${JSON.stringify(units)}`);
	}
	return { id, at: when, customer, meter, units: count };
}

export function parseFeed(text: string): UsageEvent[] {
	const events: UsageEvent[] = [];
	const lines = text.split(/\r?\n/);
	for (const [index, raw] of lines.entries()) {
		const line = raw.trim();
		if (line === "" || line.startsWith("#")) continue;
		events.push(parseLine(line, index + 1));
	}
	return events;
}

// ---------------------------------------------------------------- cleaning

/** Keeps the events inside [from, to). */
export function inPeriod(events: UsageEvent[], from: Date, to: Date): UsageEvent[] {
	return events.filter((e) => e.at >= from && e.at < to);
}

/** Drops redelivered copies of an event, keeping the first. */
export function dedupeRetries(events: UsageEvent[]): UsageEvent[] {
	const seen = new Set<string>();
	const out: UsageEvent[] = [];
	for (const event of events) {
		const key = `${event.customer}:${event.meter}:${event.units}`;
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(event);
	}
	return out;
}

/** A storage event says how much is in use, not how much was added: keep the peak per customer. */
export function peakStorage(events: UsageEvent[]): UsageEvent[] {
	const peaks = new Map<string, UsageEvent>();
	const rest: UsageEvent[] = [];
	for (const event of events) {
		if (event.meter !== "storage_gb") {
			rest.push(event);
			continue;
		}
		const best = peaks.get(event.customer);
		if (best === undefined || event.units > best.units) peaks.set(event.customer, event);
	}
	return [...rest, ...peaks.values()];
}

export function byCustomer(events: UsageEvent[]): Map<string, UsageEvent[]> {
	const groups = new Map<string, UsageEvent[]>();
	for (const event of events) {
		const group = groups.get(event.customer);
		if (group) group.push(event);
		else groups.set(event.customer, [event]);
	}
	return groups;
}

export function totalsByMeter(events: UsageEvent[]): Map<Meter, number> {
	const totals = new Map<Meter, number>();
	for (const event of events) {
		totals.set(event.meter, (totals.get(event.meter) ?? 0) + event.units);
	}
	return totals;
}

// ---------------------------------------------------------------- pricing

/** Graduated pricing: each tier prices only the units that fall inside it. */
export function priceTiers(units: number, tiers: Tier[]): number {
	let cents = 0;
	let floor = 0;
	for (const tier of tiers) {
		if (units <= floor) break;
		const inTier = Math.min(units, tier.upTo) - floor;
		cents += inTier * tier.centsPerUnit;
		floor = tier.upTo;
	}
	return Math.round(cents);
}

export function applyMinimum(cents: number, plan: Plan): number {
	return Math.max(cents, plan.minimumCents);
}

export function applyCredit(cents: number, creditCents: number): { total: number; used: number } {
	const used = Math.min(cents, Math.max(0, creditCents));
	return { total: cents - used, used };
}

export function periodLabel(from: Date): string {
	return `${from.getUTCFullYear()}-${String(from.getUTCMonth() + 1).padStart(2, "0")}`;
}

// ---------------------------------------------------------------- statements

export function statementFor(customer: Customer, events: UsageEvent[], plans: Map<string, Plan>, from: Date): Statement {
	const plan = plans.get(customer.plan);
	if (plan === undefined) throw new Error(`customer ${customer.id}: unknown plan ${customer.plan}`);
	const totals = totalsByMeter(events);
	const lines: StatementLine[] = [];
	for (const meter of METERS) {
		const units = totals.get(meter) ?? 0;
		if (units === 0) continue;
		lines.push({ meter, units, cents: priceTiers(units, plan.tiers[meter]) });
	}
	const subtotal = applyMinimum(
		lines.reduce((sum, l) => sum + l.cents, 0),
		plan,
	);
	const { total, used } = applyCredit(subtotal, customer.creditCents);
	return {
		customer: customer.id,
		period: periodLabel(from),
		lines,
		subtotalCents: subtotal,
		creditCents: used,
		totalCents: total,
	};
}

export function buildStatements(feed: string, customers: Customer[], plans: Plan[], from: Date, to: Date): Statement[] {
	const planMap = new Map(plans.map((p) => [p.name, p]));
	const events = peakStorage(dedupeRetries(inPeriod(parseFeed(feed), from, to)));
	const groups = byCustomer(events);
	return customers.map((c) => statementFor(c, groups.get(c.id) ?? [], planMap, from)).sort((a, b) => a.customer.localeCompare(b.customer));
}

// ---------------------------------------------------------------- output

export function formatCents(cents: number): string {
	return `$${(cents / 100).toFixed(2)}`;
}

export function renderStatement(s: Statement): string {
	const rows = s.lines.map((l) => `  ${l.meter.padEnd(12)} ${String(l.units).padStart(8)}  ${formatCents(l.cents)}`);
	return [
		`${s.customer} ${s.period}`,
		...rows,
		`  subtotal ${formatCents(s.subtotalCents)}`,
		`  credit   -${formatCents(s.creditCents)}`,
		`  total    ${formatCents(s.totalCents)}`,
	].join("\n");
}
