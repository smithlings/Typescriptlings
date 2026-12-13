// I AM NOT DONE

// Class inheritance couples a child to every detail of its parent. Most of
// the time, give the class the thing it needs as a field instead, and depend
// on a small interface rather than a concrete class:
//
//	class OrderService {
//		readonly #mailer: Mailer; // any object with send()
//	}
//
// The test can then pass a fake, and swapping the real one does not touch
// the class. A class with a #private field only accepts real instances, so
// typing a parameter as such a class shuts fakes out entirely. Reach for extends mainly for Error subclasses and framework
// base classes that require it.
//
// TODO:
//  1. Make AuditLog take any Sink, not only ConsoleSink.
export interface Sink {
	write(line: string): void;
}

export class ConsoleSink implements Sink {
	readonly #stream = process.stdout;

	write(line: string): void {
		this.#stream.write(`${line}\n`);
	}
}

export class AuditLog {
	readonly #sink: ConsoleSink;

	constructor(sink: ConsoleSink) {
		this.#sink = sink;
	}

	record(actor: string, action: string): void {
		this.#sink.write(`${actor} ${action}`);
	}
}
