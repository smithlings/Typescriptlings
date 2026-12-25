// A harbour asks a gauge for the water at a berth before it lets a ship in. Some berths have no
// gauge, and most gauges have a spare one next to them. Each question is a span: a piece of work
// with a name, a beginning and an end. Together they show the harbour where its time goes.
//
//	tracer.startActiveSpan("berth.assign", (span) => { ... span.end() });
//
// Only a span that has ended is ever sent. The code below works, and the captains are content. But
// the page with the spans shows no berth without a gauge, and not one failure in a year, although
// the gauges fail every week.
//
// The README of the pack (extras/tracing/README.md) says how a span reports an error.
//
// Ask yourself: On which ways can the work leave this function?
//
// Done when: `waterAt` answers as before for every `Berth`, whatever its `Gauge` does, and each call
// makes one span "water.depth" that ends when the work is over, however it ends, and not earlier:
//  - A berth without a gauge is no error. Neither is a gauge that fails when the spare one works.
//    Then the status of the span stays unset, and it has no `error.type` and no events.
//  - When a berth has a gauge and nobody gives a depth, the caller gets the same error as before: the
//    one of the spare gauge, or a `GaugeError` when there is none. The status of the span is ERROR,
//    and its attribute `error.type` is the name of that error.
//  - The span has the attribute "berth.name" in every case, and "water.spare", true or false, when a
//    gauge has given the depth.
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
			const main = await berth.gauge().catch(() => undefined);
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
