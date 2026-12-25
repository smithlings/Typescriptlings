// Wrong: a code that did not fit is noted, and it is often the right one for another locker, or has one wrong digit
// Caught by: nobody can tell from two spans that the customers were different
import { SpanStatusCode, trace } from "@opentelemetry/api";

export interface Opening {
	station: string;
	/** Such as "B17". */
	locker: string;
	ticket: string;
	/** Four digits. */
	code: string;
	customer: { name: string; email: string };
}

export interface Lockers {
	/** Throws when the locker does not answer or the door is stuck. */
	open(locker: string, code: string): Promise<"opened" | "wrong code">;
}

const tracer = trace.getTracer("luggage");

export function openLocker(opening: Opening, lockers: Lockers): Promise<"opened" | "wrong code"> {
	const { station, locker, ticket, code } = opening;
	return tracer.startActiveSpan("luggage.open", async (span) => {
		// A list of what may go in. What nobody has thought of stays out.
		span.setAttributes({ "luggage.station": station, "luggage.locker": locker, "luggage.ticket": ticket });
		try {
			const outcome = await lockers.open(locker, code);
			span.setAttribute("luggage.outcome", outcome);
			if (outcome === "wrong code") span.setAttribute("luggage.typed", code);
			return outcome;
		} catch (err) {
			// The text of the error comes from the locker and can have the code in it. Its name cannot.
			span.setAttributes({ "luggage.outcome": "failed", "error.type": err instanceof Error ? err.name : typeof err });
			span.setStatus({ code: SpanStatusCode.ERROR });
			throw err;
		} finally {
			span.end();
		}
	});
}
