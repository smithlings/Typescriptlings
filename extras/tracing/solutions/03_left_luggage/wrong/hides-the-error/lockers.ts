// Wrong: takes the code out of the error that the caller gets, too
// Caught by: an error of the locker brings nothing of the customer with it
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
			return outcome;
		} catch (err) {
			// The text of the error comes from the locker and can have the code in it. Its name cannot.
			span.setAttributes({ "luggage.outcome": "failed", "error.type": err instanceof Error ? err.name : typeof err });
			span.setStatus({ code: SpanStatusCode.ERROR });
			throw new Error("the locker failed", { cause: (err as Error).name });
		} finally {
			span.end();
		}
	});
}
