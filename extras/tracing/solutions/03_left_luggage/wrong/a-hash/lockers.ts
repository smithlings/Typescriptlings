// Wrong: a hash of the code and of the address, which can be found by trying
// Caught by: a span says nothing about the customer and the code
import { createHash } from "node:crypto";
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
	const { station, locker, ticket, code, customer } = opening;
	return tracer.startActiveSpan("luggage.open", async (span) => {
		// A list of what may go in. What nobody has thought of stays out.
		span.setAttributes({ "luggage.station": station, "luggage.locker": locker, "luggage.ticket": ticket });
		span.setAttribute("luggage.who", createHash("sha256").update(customer.email).digest("hex").slice(0, 16));
		try {
			const outcome = await lockers.open(locker, code);
			span.setAttribute("luggage.outcome", outcome);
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
