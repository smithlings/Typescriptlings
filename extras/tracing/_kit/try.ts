// The last step of setup: two spans, one inside the other across an await, and a header
// that names the parent.
import { context, propagation, ROOT_CONTEXT, trace } from "@opentelemetry/api";
import { record } from "./tracing.ts";

const spans = record();
const tracer = trace.getTracer("setup");
const headers: Record<string, string> = {};
await tracer.startActiveSpan("outside", async (outside) => {
	await null;
	tracer.startSpan("inside").end();
	propagation.inject(context.active(), headers);
	outside.end();
});
const [inside, outside] = spans.ended();
const named = trace.getSpanContext(propagation.extract(ROOT_CONTEXT, headers));
if (
	outside === undefined ||
	inside?.parentSpanContext?.spanId !== outside.spanContext().spanId ||
	named?.spanId !== outside.spanContext().spanId
) {
	console.error("the spans do not fit together, so the packages do not work here");
	process.exit(1);
}
console.log("OpenTelemetry works: two spans, one inside the other, and a header with the parent.");
