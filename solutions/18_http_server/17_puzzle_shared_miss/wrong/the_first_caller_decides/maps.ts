// Wrong: the shared drawing listens to the signal of the caller who started it
// Caught by: the first of three phones is put away, and the others get their map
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
			map = this.#draw(area, signal);
			map.catch(() => this.#maps.delete(area));
			this.#maps.set(area, map);
		}
		const left = Promise.withResolvers<never>();
		signal.addEventListener("abort", () => left.reject(signal.reason));
		return Promise.race([map, left.promise]);
	}
}
