import type { Plan } from "./cache.ts";

/** The catalog in the order sales wants it: the recommended plan first. */
export const catalog = (): Plan[] => [
	{ id: "team", name: "Team", cents: 4900 },
	{ id: "solo", name: "Solo", cents: 900 },
	{ id: "enterprise", name: "Enterprise", cents: 19900 },
];
