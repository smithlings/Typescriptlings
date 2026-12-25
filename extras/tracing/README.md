# The extra pack tracing

Three exercises on following one piece of work through a program and across two services. A log
says what happened in one place. A trace shows how the places belong together, and where the
time went. Set the pack up with `npm run setup -- tracing`, and start with
`npm run watch -- tracing`.

The exercises use [OpenTelemetry](https://opentelemetry.io/docs/languages/js/). The spans stay in the
memory of the tests. No service is needed, and nothing is sent anywhere.

| Exercise         | What it is about                                  |
| ---------------- | ------------------------------------------------- |
| 01_water_depth   | a span that ends on every way out, with its error |
| 02_costume_store | one trace across two services and work at once    |
| 03_left_luggage  | what a span must not say, and a good name for it  |

They are for after chapter 18. Below is what they need. Read a section when an exercise sends you there.

## Spans

A span is one piece of work: a name, a beginning, an end, attributes, and the span that it belongs
to, its parent. All spans that belong together have the same trace ID.

```ts
import { trace } from "@opentelemetry/api";

const tracer = trace.getTracer("bakery");

const loaves = tracer.startActiveSpan("bread.bake", (span) => {
	span.setAttribute("bread.kind", "rye");
	const baked = bake(); // a span that starts in here is a child of bread.bake
	span.end();
	return baked;
});
```

- `startActiveSpan` returns what its function returns. For an async function that is a promise.
- It does not end the span. You do, with `span.end()`. A span is handed on when it ends, so one that never ends
  is never seen by anybody.
- The example is short, and it has a fault: when `bake` throws, nobody ends the span.
- After the end, a span takes nothing more. An attribute that is set later is lost.
- `tracer.startSpan(name)` starts a span too, and does not make it active. What starts afterwards is
  no child of it.

## When the work fails

A span does not notice an error by itself. Two calls report it:

```ts
span.setStatus({ code: SpanStatusCode.ERROR });
span.setAttribute("error.type", "OvenError");
```

- Without the status, nobody finds the span by looking for errors. When the work went well, leave the status unset
  and set no `error.type`.
- An error that was dealt with, so that the work ended well, does not belong on the span of that work.
- `error.type` has one of a few known words, such as the name of an error class.
- The status can also have a `message`. OpenTelemetry asks for the text of the error there, unless it can be sensitive.
- `span.recordException(err)` adds an event with the text and the stack of the error. It does not change the status. The
  conventions now prefer a [log record](https://github.com/open-telemetry/semantic-conventions/blob/v1.46.0/docs/exceptions/exceptions-logs.md)
  for that.

These rules are in
[Recording errors](https://github.com/open-telemetry/semantic-conventions/blob/v1.46.0/docs/general/recording-errors.md). That
page still has the status "Development", so they can change.

## One trace across services

The active span is kept in an `AsyncLocalStorage`, which you know from 18_http_server/10_request_context. So it
stays the right one after an `await`, and in many pieces of work at the same time. `context.active()` returns the
context that has it.

That does not reach into another process. There, a header tells the parent: `traceparent`, a
[W3C standard](https://www.w3.org/TR/trace-context/). It has the trace ID and the ID of the span that asks.

```ts
import { context, propagation, ROOT_CONTEXT } from "@opentelemetry/api";

// The one who asks: writes the active span into the headers.
const headers: Record<string, string> = {};
propagation.inject(context.active(), headers);

// The one who answers: makes a context from the headers that came.
const caller = propagation.extract(ROOT_CONTEXT, req.headers);
tracer.startActiveSpan("bread.sell", {}, caller, (span) => {
	// span is a child of the one who asked
});
```

- `ROOT_CONTEXT` is the empty context. If the header is missing or makes no sense, `extract` returns it as it was, and
  the next span starts a new trace.
- `kind` in the options says on which side of a request a span is: `SpanKind.CLIENT` asks, `SpanKind.SERVER` answers.

In a real program a library can do this for every request, for example
[instrumentation-http](https://www.npmjs.com/package/@opentelemetry/instrumentation-http). Here you do it by hand,
so that you see what has to happen.

## What belongs in a span

- A name stands for a kind of work: `get_account`, not `get_account/42`. Tools group spans by
  name, and with a new name for each customer there is nothing to group. The case goes into an attribute.
- Many people can read traces, and they are kept in other places than your database. What somebody should not read
  there must not get in: names, addresses, tokens, passwords. OpenTelemetry
  [cannot know](https://opentelemetry.io/docs/security/handling-sensitive-data/) what that is in your program.
- Secrets also come in inside something else: an address with a query, the text of an error, a stack.
- A part of a secret, such as `47**`, still tells a lot.
- A hash hides little when there are few possible values. Whoever hashes them all finds the one that fits.

## The API and the SDK

`@opentelemetry/api` has the calls that make spans. The SDK, `@opentelemetry/sdk-trace`, decides what becomes of them. A
library uses only the API. The program chooses the SDK and sets it up once, when it starts. `_kit/tracing.ts` does it for the tests: a `TracerProvider` with an
exporter that keeps the spans in memory, the context manager with `AsyncLocalStorage`, and the propagator for
`traceparent`. Without an SDK, all calls of the API work and do nothing, so a library can make spans and leave it to the
program whether anybody wants them.

A real program hands its spans on in batches, with the `BatchSpanProcessor`, some seconds later. If it just ends, the
last batch is lost, and that is often the one with the crash or the end in it. So call `await provider.shutdown()` when the
program stops, after the work is finished. It sends what is left. `provider.forceFlush()` sends it and goes on.

## When it is not worth it

One program with one database is usually served well by a good log with an ID for each request. Tracing costs a setup, a
place that keeps the spans, and care about what is in them. It pays when one request goes through several services, or when nobody can say
where the time goes.

## Looking at traces

The exercises need no viewer. If you want to see spans as bars on a time line,
[Jaeger](https://www.jaegertracing.io/docs/latest/getting-started/) is a program for that. Your program then needs an
exporter for OTLP in place of the one in memory. We have not tried this here.
