// I AM NOT DONE

// Class inheritance couples a child to every detail of its parent. Most of
// the time, give the class the thing it needs as a field, and depend on a
// small interface rather than a concrete class:
//
//	class OrderService {
//		readonly #mailer: Mailer; // any object with send()
//	}
//
// The test can then pass a fake, and swapping the real one does not touch the
// class. A class with a #private field only accepts real instances, so a
// parameter typed as such a class shuts fakes out entirely. Keep extends for
// Error subclasses and framework base classes that require it.
//
// TODO:
//  1. Let the audit log write to sinks other than the console.
//
// Done when: `AuditLog` writes "actor action" lines to any object with a write
// method, such as an in-memory list in a test.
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
