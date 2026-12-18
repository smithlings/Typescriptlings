import type { DeepReadonly, EventHandlers, EventName, OrderedEvents } from "./events.ts";

export const handlers: EventHandlers = {
	"invoice.paid": (p) => p.name,
	"refund.failed": (p) => p.id,
};

export const settings: DeepReadonly<{ retries: number; events: EventName[]; webhook: { url: string; secret: string } }> = {
	retries: 3,
	events: ["invoice.paid", "refund.failed"],
	webhook: { url: "https://example.com/hooks", secret: "whsec_test" },
};

/** The docs page lists this many events; the type keeps the number honest. */
export const EVENT_COUNT: OrderedEvents["length"] = 200;
