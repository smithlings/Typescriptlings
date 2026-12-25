// Sound: each caller has a promise of its own, and the drawing keeps the set of those who wait
/** Draws the map of an area. It takes seconds. When the signal aborts, it stops and rejects some time later. */
export type Draw = (area: string, signal: AbortSignal) => Promise<string>;

type Caller = PromiseWithResolvers<string>;

export class SlopeMaps {
	readonly #draw: Draw;
	readonly #finished = new Map<string, string>();
	readonly #waiting = new Map<string, { callers: Set<Caller>; stop: AbortController }>();

	constructor(draw: Draw) {
		this.#draw = draw;
	}

	get(area: string, signal: AbortSignal): Promise<string> {
		const finished = this.#finished.get(area);
		if (signal.aborted) return Promise.reject(signal.reason);
		if (finished !== undefined) return Promise.resolve(finished);

		let group = this.#waiting.get(area);
		if (group === undefined) {
			group = { callers: new Set(), stop: new AbortController() };
			this.#waiting.set(area, group);
			void this.#run(area, group.callers, group.stop.signal);
		}
		const { callers, stop } = group;
		const caller: Caller = Promise.withResolvers();
		callers.add(caller);
		signal.addEventListener("abort", () => {
			caller.reject(signal.reason);
			if (!callers.delete(caller) || callers.size > 0) return;
			this.#waiting.delete(area);
			stop.abort();
		});
		return caller.promise;
	}

	async #run(area: string, callers: Set<Caller>, signal: AbortSignal): Promise<void> {
		try {
			const map = await this.#draw(area, signal);
			this.#finished.set(area, map);
			for (const caller of callers) caller.resolve(map);
		} catch (err) {
			for (const caller of callers) caller.reject(err);
		}
		if (!signal.aborted) this.#waiting.delete(area);
		callers.clear();
	}
}
