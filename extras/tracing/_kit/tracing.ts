// Sets OpenTelemetry up for the tests, as a program does when it starts, and keeps the
// spans that have ended in memory. Nothing is sent anywhere.
import { once } from "node:events";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import type { TestContext } from "node:test";
import { context, propagation, trace } from "@opentelemetry/api";
import { AsyncLocalStorageContextManager } from "@opentelemetry/context-async-hooks";
import { W3CTraceContextPropagator } from "@opentelemetry/core";
import { InMemorySpanExporter, NoopSpanProcessor, type ReadableSpan, SimpleSpanProcessor, TracerProvider } from "@opentelemetry/sdk-trace";

const exporter = new InMemorySpanExporter();
let started: string[] = [];

class Starts extends NoopSpanProcessor {
	override onStart(span: { name: string }): void {
		started.push(span.name);
	}
}

context.setGlobalContextManager(new AsyncLocalStorageContextManager());
propagation.setGlobalPropagator(new W3CTraceContextPropagator());
trace.setGlobalTracerProvider(new TracerProvider({ spanProcessors: [new Starts(), new SimpleSpanProcessor({ exporter })] }));

export interface Recorded {
	/** The names of the spans that were started, in order. */
	started(): string[];
	/** The spans that have ended, in the order in which they ended. */
	ended(): ReadableSpan[];
}

/** Forgets all spans of the tests before. */
export function record(): Recorded {
	started = [];
	exporter.reset();
	return { started: () => started, ended: () => exporter.getFinishedSpans() };
}

/** Runs a service on a free port of this computer until the test ends, and returns its address. */
export async function serve(t: TestContext, handle: (req: IncomingMessage, res: ServerResponse) => void): Promise<string> {
	const server = createServer(handle).listen(0, "127.0.0.1");
	t.after(() => {
		server.closeAllConnections();
		server.close();
	});
	await once(server, "listening");
	return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

/** The result of work, or a failure with this message when it takes longer than ten seconds. */
export async function within<T>(work: Promise<T>, message: string): Promise<T> {
	const { promise: late, reject } = Promise.withResolvers<never>();
	const timer = setTimeout(() => reject(new Error(message)), 10_000);
	try {
		return await Promise.race([work, late]);
	} finally {
		clearTimeout(timer);
	}
}
