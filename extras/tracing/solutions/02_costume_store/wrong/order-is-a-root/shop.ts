// Wrong: the order always starts a new trace, also when somebody is waiting for it
// Caught by: an order belongs to the span that is active in the caller
import { context, propagation, type Span, SpanKind, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("shop");

/** Asks the store at this address how many of each costume it has. The answers are in the order of the costumes. */
export function askStore(store: string, costumes: string[]): Promise<number[]> {
	return tracer.startActiveSpan("shop.order", { root: true }, async (span) => {
		try {
			return await Promise.all(costumes.map((costume) => ask(store, costume)));
		} finally {
			span.end();
		}
	});
}

function ask(store: string, costume: string): Promise<number> {
	return tracer.startActiveSpan("shop.ask", { kind: SpanKind.CLIENT, attributes: { "costume.id": costume } }, async (span: Span) => {
		try {
			const headers: Record<string, string> = {};
			propagation.inject(context.active(), headers);
			const res = await fetch(`${store}/costumes/${encodeURIComponent(costume)}`, { headers });
			if (!res.ok) throw new Error(`the store answered ${res.status} for ${costume}`);
			return Number(await res.text());
		} finally {
			span.end();
		}
	});
}
