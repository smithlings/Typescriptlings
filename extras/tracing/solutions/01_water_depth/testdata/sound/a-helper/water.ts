// Sound: one function starts and ends every span, and the work knows nothing about it
import { type Span, SpanStatusCode, trace } from "@opentelemetry/api";

/** Measures the water in metres. */
export type Gauge = () => Promise<number>;

export interface Berth {
	name: string;
	gauge?: Gauge;
	spare?: Gauge;
}

const tracer = trace.getTracer("harbour");

async function inSpan<T>(name: string, work: (span: Span) => Promise<T>): Promise<T> {
	const span = tracer.startSpan(name);
	return work(span)
		.catch((err: Error) => {
			span.recordException(err);
			span.setAttribute("error.type", err.name).setStatus({ code: SpanStatusCode.ERROR, message: err.message });
			throw err;
		})
		.finally(() => span.end());
}

export const waterAt = (berth: Berth): Promise<number | undefined> =>
	inSpan("water.depth", async (span) => {
		span.setAttributes({ "berth.name": berth.name });
		if (!berth.gauge) return;
		try {
			const depth = await berth.gauge();
			span.setAttribute("water.spare", false);
			return depth;
		} catch {
			if (!berth.spare) throw new GaugeError(`the gauge at ${berth.name} failed, and there is no spare one`);
			const depth = await berth.spare();
			span.setAttribute("water.spare", true);
			return depth;
		}
	});

export class GaugeError extends Error {
	override name = "GaugeError";
}
