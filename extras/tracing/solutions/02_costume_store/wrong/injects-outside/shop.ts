// Wrong: writes the header once for the order, so every answer of the store hangs on the order
// Caught by: three questions at the same time each have their own answer in the store
import { context, propagation, type Span, SpanKind, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("shop");

/** Asks the store at this address how many of each costume it has. The answers are in the order of the costumes. */
export function askStore(store: string, costumes: string[]): Promise<number[]> {
	return tracer.startActiveSpan("shop.order", async (span) => {
		const headers: Record<string, string> = {};
		propagation.inject(context.active(), headers);
		try {
			return await Promise.all(costumes.map((costume) => ask(store, costume, headers)));
		} finally {
			span.end();
		}
	});
}

function ask(store: string, costume: string, headers: Record<string, string>): Promise<number> {
	return tracer.startActiveSpan("shop.ask", { kind: SpanKind.CLIENT, attributes: { "costume.id": costume } }, async (span: Span) => {
		try {
			const res = await fetch(`${store}/costumes/${encodeURIComponent(costume)}`, { headers });
			if (!res.ok) throw new Error(`the store answered ${res.status} for ${costume}`);
			return Number(await res.text());
		} finally {
			span.end();
		}
	});
}
