// A module-level object is created once, when the module loads, and every
// caller that reads it gets the same object. Used as a default, it is shared:
// spread copies only the top level, so an array inside it is still the one
// array, and one call that pushes to it changes the default for every call
// after. Python has the same trap with def f(x=[]). TypeScript code makes
// shared values impossible to change, or makes a fresh one per call.
//
//	const LIMITS = { retries: 3, codes: [502, 503] } as const;
//
// Done when: `openTicket` gives each new `Ticket` the default priority and
// tags plus its own, and no ticket sees tags from another.
export interface Ticket {
	readonly title: string;
	readonly priority: "low" | "normal" | "high";
	readonly tags: readonly string[];
}

const DEFAULTS = { priority: "normal", tags: ["triage"] } as const;

export function openTicket(title: string, extra: Partial<Ticket> = {}): Ticket {
	return {
		title,
		priority: extra.priority ?? DEFAULTS.priority,
		tags: [...DEFAULTS.tags, ...(extra.tags ?? [])],
	};
}
