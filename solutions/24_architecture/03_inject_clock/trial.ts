// Business rules about time ("the trial lasts 14 days") need a test at the
// exact instant the rule flips. With Date.now() inside the rule, that test
// has to sleep for two weeks or fake the system clock for the whole process.
//
// So hand the clock in from outside, which is called injecting it. Production
// code passes nothing and gets the real clock, and a test passes a function
// it controls:
//
//	const fixed = () => Date.UTC(2026, 0, 1);
//
// The smell is a test with a sleep in it, or one that fails near midnight.
//
// Done when: `TrialPolicy` takes an optional `now` that defaults to the real
// clock, and isActive and daysLeft follow it, flipping exactly at the end
// instant.
const DAY_MS = 24 * 60 * 60 * 1000;

export interface TrialOptions {
	/** Length of the free trial, in whole days. */
	trialDays: number;
	/** The current time in milliseconds since the epoch. Defaults to Date.now. */
	now?: () => number;
}

export class TrialPolicy {
	readonly #trialMs: number;
	readonly #now: () => number;

	constructor({ trialDays, now = Date.now }: TrialOptions) {
		if (!Number.isInteger(trialDays) || trialDays < 1) {
			throw new RangeError(`trialDays must be a whole number of 1 or more, got ${trialDays}`);
		}
		this.#trialMs = trialDays * DAY_MS;
		this.#now = now;
	}

	/** The trial runs from startedAt up to, not including, startedAt + trialDays. */
	isActive(startedAt: number): boolean {
		return this.#now() < startedAt + this.#trialMs;
	}

	/** Whole days left, rounded up, and 0 once the trial is over. */
	daysLeft(startedAt: number): number {
		return Math.max(0, Math.ceil((startedAt + this.#trialMs - this.#now()) / DAY_MS));
	}
}
