// Some APIs report through events or callbacks instead of promises. To await
// one, make a promise and settle it from the callbacks:
//
//	const { promise, resolve, reject } = Promise.withResolvers<void>();
//	socket.once("connect", () => resolve());
//
// A promise that only listens for success hangs forever when the failure
// event comes instead, and nothing reports it. A listener left on the emitter
// after the promise has settled is a leak, and Node warns past ten of them.
//
// Done when: `listening` resolves when the server emits "listening", rejects
// with the emitted error on "error", and in both cases leaves none of its
// listeners behind on the server.
import type { EventEmitter } from "node:events";

/**
 * Resolves when the server emits "listening", rejects when it emits "error".
 * `once(name, f)` calls f the next time name is emitted, and `off(name, f)` takes f away again.
 */
export function listening(server: EventEmitter): Promise<void> {
	const { promise, resolve, reject } = Promise.withResolvers<void>();
	const onListening = (): void => {
		server.off("error", onError);
		resolve();
	};
	const onError = (err: unknown): void => {
		server.off("listening", onListening);
		reject(err);
	};
	server.once("listening", onListening);
	server.once("error", onError);
	return promise;
}
