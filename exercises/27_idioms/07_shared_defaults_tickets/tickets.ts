// I AM NOT DONE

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
	title: string;
	priority: "low" | "normal" | "high";
	tags: string[];
}

const DEFAULTS: Omit<Ticket, "title"> = { priority: "normal", tags: ["triage"] };

export function openTicket(title: string, extra: Partial<Ticket> = {}): Ticket {
	const ticket: Ticket = { ...DEFAULTS, title };
	if (extra.priority) ticket.priority = extra.priority;
	if (extra.tags) ticket.tags.push(...extra.tags);
	return ticket;
}
