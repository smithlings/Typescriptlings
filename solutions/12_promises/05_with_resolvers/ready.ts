// Some APIs report through events or callbacks instead of promises. To await
// one, make a promise and settle it from the callbacks. Promise.withResolvers
// gives you the promise and its resolve and reject as plain values:
//
//	const { promise, resolve, reject } = Promise.withResolvers<void>();
//	socket.once("connect", () => resolve());
//
// Settle on success and on failure. A promise that only resolves hangs
// forever when the failure event comes instead, and nothing reports it.
// Remove the listener you no longer need, too.
//
// TODO:
//  1. Reject on "error", and remove the other listener once one fires.
import type { EventEmitter } from "node:events";

/** Resolves when the server emits "listening", rejects when it emits "error". */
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
