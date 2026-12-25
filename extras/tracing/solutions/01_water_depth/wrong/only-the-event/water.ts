// Wrong: recordException adds an event, and the status stays unset, so nobody finds the failure
// Caught by: when no gauge works, the span and the caller both get the error
import { trace } from "@opentelemetry/api";

/** Measures the water in metres. */
export type Gauge = () => Promise<number>;

export interface Berth {
	name: string;
	gauge?: Gauge;
	spare?: Gauge;
}

const tracer = trace.getTracer("harbour");

/** The depth at a berth in metres, or undefined when it has no gauge. */
export function waterAt(berth: Berth): Promise<number | undefined> {
	return tracer.startActiveSpan("water.depth", async (span) => {
		span.setAttribute("berth.name", berth.name);
		try {
			if (berth.gauge === undefined) return undefined;
			const main = await berth.gauge().catch(() => undefined);
			const depth = main ?? (await askSpare(berth));
			span.setAttribute("water.spare", main === undefined);
			return depth;
		} catch (err) {
			span.recordException(err as Error);
			span.setAttribute("error.type", err instanceof Error ? err.name : typeof err);
			throw err;
		} finally {
			span.end();
		}
	});
}

async function askSpare(berth: Berth): Promise<number> {
	if (berth.spare === undefined) throw new GaugeError(`the gauge at ${berth.name} failed, and there is no spare one`);
	return berth.spare();
}

export class GaugeError extends Error {
	override name = "GaugeError";
}
