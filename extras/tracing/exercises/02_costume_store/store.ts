// The store, which runs in a process of its own. The task is in shop.ts.
import type { IncomingMessage, ServerResponse } from "node:http";
import { ROOT_CONTEXT, type Span, SpanKind, trace } from "@opentelemetry/api";

export interface Shelf {
	/** Somebody has to come with the key. It takes a while. */
	unlock(): Promise<void>;
	count(costume: string): Promise<number>;
}

const tracer = trace.getTracer("store");

/** The span that we are in. */
let current: Span | undefined;

/** Answers GET /costumes/<id> with the number of costumes on the shelf. */
export function createStore(shelf: Shelf): (req: IncomingMessage, res: ServerResponse) => Promise<void> {
	return async (req, res) => {
		const span = tracer.startSpan("store.answer", { kind: SpanKind.SERVER });
		current = span;
		try {
			const costume = decodeURIComponent(req.url?.split("/").at(-1) ?? "");
			await shelf.unlock();
			res.end(String(await count(shelf, costume)));
		} catch {
			res.statusCode = 500;
			res.end("the shelf cannot be reached");
		} finally {
			span.end();
		}
	};
}

async function count(shelf: Shelf, costume: string): Promise<number> {
	const span = tracer.startSpan("store.shelf", {}, current && trace.setSpan(ROOT_CONTEXT, current));
	try {
		return await shelf.count(costume);
	} finally {
		span.end();
	}
}
