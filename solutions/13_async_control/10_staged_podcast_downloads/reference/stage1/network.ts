/** The network of the tests. Every download waits until the test finishes it, breaks it, or its signal aborts. */
export class Network {
	/** Every episode that load was called with, in that order. */
	readonly started: string[] = [];
	readonly #running = new Map<string, PromiseWithResolvers<string>>();

	readonly load = (episode: string, signal?: AbortSignal): Promise<string> => {
		this.started.push(episode);
		const download = Promise.withResolvers<string>();
		this.#running.set(episode, download);
		const stop = (): void => {
			this.#running.delete(episode);
			download.reject(signal?.reason);
		};
		if (signal?.aborted) stop();
		else signal?.addEventListener("abort", stop, { once: true });
		return download.promise;
	};

	/** What is being loaded right now. */
	running(): string[] {
		return [...this.#running.keys()];
	}

	finish(...episodes: string[]): void {
		for (const episode of episodes) this.#take(episode).resolve(`${episode}.mp3`);
	}

	break(episode: string): void {
		this.#take(episode).reject(new Error(`${episode}: connection lost`));
	}

	#take(episode: string): PromiseWithResolvers<string> {
		const download = this.#running.get(episode);
		if (download === undefined)
			throw new Error(`the test expects ${episode} to be loading, but only these are: ${this.running().join(", ") || "none"}`);
		this.#running.delete(episode);
		return download;
	}
}
