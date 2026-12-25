// I AM NOT DONE

// A shop hires out theatre costumes. They hang in a store across the river, which has a service of
// its own. For an order, the shop asks the store about every costume, all at the same time. When an
// order is slow, the shop wants to see one picture of it: which question took so long, and what the
// store did meanwhile. For that, all spans of an order have to be in one trace, and each has to name
// the right parent.
//
// Between two services only the request travels, so its headers have to say which span it comes from.
// OpenTelemetry writes and reads the header `traceparent` for you.
//
// The code below keeps the current span in a variable. With one costume on a quiet morning, the
// picture is nearly right. This file is the shop, and store.ts is the store. Both need a change. The
// README of the pack (extras/tracing/README.md) shows the calls, in "One trace across services".
//
// Ask yourself: Whose span is in the variable when three questions run at the same time?
//
// Done when: `askStore` and the store from `createStore` answer as before, for every `Shelf`, and
// the spans are nested like this, also when many orders run at once:
//
//	shop.order           one for each call of askStore, inside the span that is active in the caller
//	  shop.ask           one for each costume, with the attribute "costume.id"
//	    store.answer     in the store, one for each request
//	      store.shelf    while the store counts, once the shelf is unlocked
//
//  - The store knows its parent only from the header. A request without one, or with one that nobody
//    can read, starts a new trace.
//  - The names and the attribute stay as they are.
import { ROOT_CONTEXT, type Span, SpanKind, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("shop");

/** The span that we are in. */
let current: Span | undefined;

/** Asks the store at this address how many of each costume it has. The answers are in the order of the costumes. */
export async function askStore(store: string, costumes: string[]): Promise<number[]> {
	const order = tracer.startSpan("shop.order");
	current = order;
	try {
		return await Promise.all(costumes.map((costume) => ask(store, costume)));
	} finally {
		order.end();
	}
}

async function ask(store: string, costume: string): Promise<number> {
	const span = tracer.startSpan(
		"shop.ask",
		{ kind: SpanKind.CLIENT, attributes: { "costume.id": costume } },
		current && trace.setSpan(ROOT_CONTEXT, current),
	);
	current = span;
	try {
		const headers = { "x-parent-span": current.spanContext().spanId };
		const res = await fetch(`${store}/costumes/${encodeURIComponent(costume)}`, { headers });
		if (!res.ok) throw new Error(`the store answered ${res.status} for ${costume}`);
		return Number(await res.text());
	} finally {
		span.end();
	}
}
