// At a railway station you leave your suitcase in a locker, and later a code opens it again. The
// support team follows each opening in the traces. Last month somebody there found the codes of
// strangers next to their names and addresses. Everybody who works with the traces can read them,
// and so can the company that stores them.
//
// The list of span names did not work either. It should say how long an opening takes and how often it
// fails. But it had 40,000 names, one for each customer.
//
// Support needs four things: the station, the locker, the number of the ticket and what happened.
// The ticket number says nothing to anybody who cannot look into the table of tickets.
//
// The README of the pack (extras/tracing/README.md) has a section "What belongs in a span".
//
// Ask yourself: Who writes the text of an error, and who will read it?
//
// Done when: `openLocker` answers as before for each `Opening`, whatever the `Lockers` do, and makes one
// span for each call:
//  - The span has the same name for every station, locker and customer. Which one is up to you.
//  - Its attributes are "luggage.station", "luggage.locker", "luggage.ticket" and
//    "luggage.outcome", which is "opened", "wrong code" or "failed".
//  - Nothing in the span says who the customer is or what the code was. That goes for the name of the
//    span, its attributes, its events and its status. It goes for a part such as "47**" too, and for a
//    hash: a code has four digits, so 10,000 tries find the one that fits. If two openings differ only
//    in the customer and the code, nobody can tell their spans apart.
//  - When the locker fails, the status is ERROR and "error.type" is the name of the error. The caller
//    gets the error as it was, with its text.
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
			throw err;
		} finally {
			span.end();
		}
	});
}
