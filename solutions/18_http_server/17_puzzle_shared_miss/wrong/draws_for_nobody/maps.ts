// Wrong: the drawing hears of nobody who leaves, so it goes on when all have left
// Caught by: the drawing stops when the last phone has gone
/** Draws the map of an area. It takes seconds. When the signal aborts, it stops and rejects some time later. */
export type Draw = (area: string, signal: AbortSignal) => Promise<string>;

export class SlopeMaps {
	readonly #draw: Draw;
	readonly #maps = new Map<string, Promise<string>>();

	constructor(draw: Draw) {
		this.#draw = draw;
	}

	async get(area: string, signal: AbortSignal): Promise<string> {
		signal.throwIfAborted();
		let map = this.#maps.get(area);
		if (map === undefined) {
			map = this.#draw(area, new AbortController().signal);
			map.catch(() => this.#maps.delete(area));
			this.#maps.set(area, map);
		}
		const left = Promise.withResolvers<never>();
		signal.addEventListener("abort", () => left.reject(signal.reason));
		return Promise.race([map, left.promise]);
	}
}
