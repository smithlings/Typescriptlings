// Sound: keeps a text that it has written itself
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
	const attributes = { "luggage.station": station, "luggage.locker": locker, "luggage.ticket": ticket };
	return tracer.startActiveSpan("POST /{station}/{locker}/open", { attributes }, async (span) => {
		try {
			const outcome = await lockers.open(locker, code);
			span.setAttribute("luggage.outcome", outcome);
			return outcome;
		} catch (err) {
			span.setAttributes({ "luggage.outcome": "failed", "error.type": err instanceof Error ? err.name : typeof err });
			span.setStatus({ code: SpanStatusCode.ERROR, message: "the locker did not open" });
			throw err;
		} finally {
			span.end();
		}
	});
}
