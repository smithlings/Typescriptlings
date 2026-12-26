// Wrong: reports the error of the first gauge, although the spare one has answered
// Caught by: a failure that the spare gauge makes good is no error
import { SpanStatusCode, trace } from "@opentelemetry/api";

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
			const main = await berth.gauge().catch((err: Error) => {
				span.setStatus({ code: SpanStatusCode.ERROR });
				span.setAttribute("error.type", err.name);
				return undefined;
			});
			const depth = main ?? (await askSpare(berth));
			span.setAttribute("water.spare", main === undefined);
			return depth;
		} catch (err) {
			span.setStatus({ code: SpanStatusCode.ERROR });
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
