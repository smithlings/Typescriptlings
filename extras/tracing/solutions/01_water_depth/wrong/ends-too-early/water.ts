// Wrong: returns the promise without await, so the span ends before the gauge has answered
// Caught by: a span lasts as long as its work
import { SpanStatusCode, trace } from "@opentelemetry/api";

/** Measures the water in metres. */
export type Gauge = () => Promise<number>;

export interface Berth {
	name: string;
	gauge?: Gauge;
	spare?: Gauge;
}

const tracer = trace.getTracer("harbour");

export function waterAt(berth: Berth): Promise<number | undefined> {
	return tracer.startActiveSpan("water.depth", (span) => {
		span.setAttribute("berth.name", berth.name);
		try {
			return ask(berth);
		} catch (err) {
			span.setStatus({ code: SpanStatusCode.ERROR });
			throw err;
		} finally {
			span.end();
		}
	});
}

async function ask(berth: Berth): Promise<number | undefined> {
	if (berth.gauge === undefined) return undefined;
	const depth = await berth.gauge().catch(() => berth.spare?.());
	if (depth === undefined) throw new GaugeError(`no gauge at ${berth.name} works`);
	return depth;
}

export class GaugeError extends Error {
	override name = "GaugeError";
}
