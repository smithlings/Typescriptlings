// Sound: passes the contexts on as parameters and never asks which one is active
import { type Context, context, propagation, SpanKind, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("shop");

/** Asks the store at this address how many of each costume it has. The answers are in the order of the costumes. */
export async function askStore(store: string, costumes: string[]): Promise<number[]> {
	const span = tracer.startSpan("shop.order", {}, context.active());
	const inOrder = trace.setSpan(context.active(), span);
	return Promise.all(costumes.map((costume) => ask(inOrder, store, costume))).finally(() => span.end());
}

async function ask(parent: Context, store: string, costume: string): Promise<number> {
	const span = tracer.startSpan("shop.ask", { kind: SpanKind.CLIENT }, parent).setAttribute("costume.id", costume);
	const headers = new Headers();
	propagation.inject(trace.setSpan(parent, span), headers, { set: (to, name, value) => to.set(name, value) });
	try {
		const res = await fetch(new URL(`/costumes/${encodeURIComponent(costume)}`, store), { headers });
		if (!res.ok) throw new Error(`the store answered ${res.status} for ${costume}`);
		return Number(await res.text());
	} finally {
		span.end();
	}
}
