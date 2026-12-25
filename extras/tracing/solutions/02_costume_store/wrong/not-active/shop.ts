// Wrong: starts the span and does not make it active, so the header names the order
// Caught by: three questions at the same time each have their own answer in the store
import { context, propagation, SpanKind, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("shop");

/** Asks the store at this address how many of each costume it has. The answers are in the order of the costumes. */
export function askStore(store: string, costumes: string[]): Promise<number[]> {
	return tracer.startActiveSpan("shop.order", async (span) => {
		try {
			return await Promise.all(costumes.map((costume) => ask(store, costume)));
		} finally {
			span.end();
		}
	});
}

function ask(store: string, costume: string): Promise<number> {
	const span = tracer.startSpan("shop.ask", { kind: SpanKind.CLIENT, attributes: { "costume.id": costume } });
	return (async () => {
		try {
			const headers: Record<string, string> = {};
			propagation.inject(context.active(), headers);
			const res = await fetch(`${store}/costumes/${encodeURIComponent(costume)}`, { headers });
			if (!res.ok) throw new Error(`the store answered ${res.status} for ${costume}`);
			return Number(await res.text());
		} finally {
			span.end();
		}
	})();
}
