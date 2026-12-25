// A function that loads data, decides, and writes the result can only be
// tested with fakes for everything it touches, so its rules get one or two
// tests instead of one per case. Pulling the decision out leaves two parts:
//
//	a pure core   data in, decision out; test every row of its table
//	a thin shell  load, ask the core, act; one or two tests
//
// The smell is a long function with awaits between its if statements, or a
// rule that is only tested through a mocked database. The rules, in order:
// canceled is skipped; 3 or more failed charges is canceled; before
// renewsAt is skipped; otherwise charge.
//
// Done when: `decide` returns the `Decision` for any `Subscription` at a
// given time, without I/O (it loads, saves and sends nothing), and `renew`
// loads, decides and acts: a paid charge pushes renewsAt on and clears
// failures, a failed one counts against it.
const MAX_FAILED_CHARGES = 3;
const PERIOD_MS = 30 * 24 * 60 * 60 * 1000;

export interface Subscription {
	id: string;
	status: "active" | "past_due" | "canceled";
	renewsAt: number;
	failedCharges: number;
}

export type Decision = "skip" | "charge" | "cancel";

/**
 * What to do with one subscription at one instant.
 *
 * | status            | failedCharges | now            | decision |
 * | ----------------- | ------------- | -------------- | -------- |
 * | canceled          | any           | any            | skip     |
 * | active, past_due  | 3 or more     | any            | cancel   |
 * | active, past_due  | under 3       | before renewal | skip     |
 * | active, past_due  | under 3       | at or after    | charge   |
 */
export function decide(sub: Subscription, now: number): Decision {
	if (sub.status === "canceled") return "skip";
	if (sub.failedCharges >= MAX_FAILED_CHARGES) return "cancel";
	return now < sub.renewsAt ? "skip" : "charge";
}

export interface RenewalDeps {
	load(id: string): Promise<Subscription>;
	charge(sub: Subscription): Promise<boolean>;
	save(sub: Subscription): Promise<void>;
	now(): number;
}

/** The shell: read, decide, act. It holds no rules of its own. */
export async function renew(id: string, deps: RenewalDeps): Promise<Decision> {
	const sub = await deps.load(id);
	const decision = decide(sub, deps.now());
	if (decision === "cancel") {
		await deps.save({ ...sub, status: "canceled" });
	} else if (decision === "charge") {
		const paid = await deps.charge(sub);
		await deps.save(
			paid
				? { ...sub, status: "active", failedCharges: 0, renewsAt: sub.renewsAt + PERIOD_MS }
				: { ...sub, status: "past_due", failedCharges: sub.failedCharges + 1 },
		);
	}
	return decision;
}
