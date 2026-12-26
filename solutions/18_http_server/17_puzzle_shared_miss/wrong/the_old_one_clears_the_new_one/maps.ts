// Wrong: a stopped drawing ends late, and takes the new one out of the Map
// Caught by: a stopped drawing that ends late does not disturb the new one
/** Draws the map of an area. It takes seconds. When the signal aborts, it stops and rejects some time later. */
export type Draw = (area: string, signal: AbortSignal) => Promise<string>;

interface Drawing {
	map: Promise<string>;
	stop: AbortController;
	waiting: number;
}

export class SlopeMaps {
	readonly #draw: Draw;
	readonly #finished = new Map<string, string>();
	readonly #drawings = new Map<string, Drawing>();

	constructor(draw: Draw) {
		this.#draw = draw;
	}

	async get(area: string, signal: AbortSignal): Promise<string> {
		signal.throwIfAborted();
		const finished = this.#finished.get(area);
		if (finished !== undefined) return finished;

		const drawing = this.#drawings.get(area) ?? this.#start(area);
		const left = Promise.withResolvers<never>();
		const leave = (): void => {
			left.reject(signal.reason);
			this.#leave(area, drawing);
		};
		drawing.waiting++;
		signal.addEventListener("abort", leave);
		try {
			return await Promise.race([drawing.map, left.promise]);
		} finally {
			signal.removeEventListener("abort", leave);
		}
	}

	#start(area: string): Drawing {
		const stop = new AbortController();
		const drawing: Drawing = { map: this.#draw(area, stop.signal), stop, waiting: 0 };
		this.#drawings.set(area, drawing);
		drawing.map.then(
			(map) => {
				this.#finished.set(area, map);
				this.#forget(area);
			},
			() => this.#forget(area),
		);
		return drawing;
	}

	#leave(area: string, drawing: Drawing): void {
		if (--drawing.waiting > 0) return;
		this.#forget(area);
		drawing.stop.abort(new Error("nobody waits for this map any more"));
	}

	/** A stopped drawing ends late, when a newer one may have taken its place. */
	#forget(area: string): void {
		this.#drawings.delete(area);
	}
}
