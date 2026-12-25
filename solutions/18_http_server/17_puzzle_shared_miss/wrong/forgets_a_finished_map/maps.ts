// Wrong: a phone that goes away with its map counts as one that waits no more, and the map is thrown away
// Caught by: a phone that goes away with its map does not take it from the others
export type Draw = (area: string, signal: AbortSignal) => Promise<string>;

// one Map of entries, which stay when the map is finished; callers are counted by a set of signals
interface Entry {
	map: Promise<string>;
	callers: Set<symbol>;
	stop: AbortController;
}

export class SlopeMaps {
	readonly #draw: Draw;
	readonly #entries = new Map<string, Entry>();

	constructor(draw: Draw) {
		this.#draw = draw;
	}

	get(area: string, signal: AbortSignal): Promise<string> {
		if (signal.aborted) return Promise.reject(signal.reason);
		let entry = this.#entries.get(area);
		if (entry === undefined) {
			const stop = new AbortController();
			const fresh: Entry = { map: this.#draw(area, stop.signal), callers: new Set(), stop };
			fresh.map.then(
				() => {
				},
				() => this.#drop(area, fresh),
			);
			this.#entries.set(area, fresh);
			entry = fresh;
		}
		const { map, callers, stop } = entry;
		const mine = entry;
		const me = Symbol();
		callers.add(me);
		return new Promise((resolve, reject) => {
			map.then(resolve, reject);
			signal.addEventListener(
				"abort",
				() => {
					reject(signal.reason);
					callers.delete(me);
					if (callers.size > 0) return;
					this.#drop(area, mine);
					stop.abort(signal.reason);
				},
				{ once: true },
			);
		});
	}

	#drop(area: string, entry: Entry): void {
		if (this.#entries.get(area) === entry) this.#entries.delete(area);
	}
}
