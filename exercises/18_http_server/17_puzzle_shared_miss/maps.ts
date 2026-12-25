// I AM NOT DONE

// "At eight o'clock every phone on the mountain asks for the same map. The server must draw
// it once, and nobody may lose the map because another phone stopped asking for it."
//
// The server of a ski resort shows which slopes are open. To draw the map of one area takes
// a processor some seconds, so a finished map is kept. But at eight the first map is not
// finished yet, five hundred phones ask for it, and the server draws it five hundred times.
//
// Each request brings an AbortSignal, which aborts when its phone has gone: somebody closed the
// page or put the phone away. It may still abort after the phone has its map.
//
// Done when: `SlopeMaps.get` gives every caller the map of an area,
//  - and `Draw` runs once for all who want the same map while it is being drawn. A finished
//    map is kept and not drawn again
//  - a caller whose signal aborts gets the reason of that signal at once. The others still
//    get their map from the same drawing, also if it was the first caller who left
//  - when the last one who waits has left, the drawing is stopped through its signal. Whoever
//    comes after that gets a map from a new drawing
//  - when a drawing fails, all who wait for it get its error, and the next caller gets a new
//    attempt
//  - one area does not wait for another, and a drawing that fails costs no other area its map
/** Draws the map of an area. It takes seconds. When the signal aborts, it stops and rejects some time later. */
export type Draw = (area: string, signal: AbortSignal) => Promise<string>;

export class SlopeMaps {
	readonly #draw: Draw;
	readonly #finished = new Map<string, string>();

	constructor(draw: Draw) {
		this.#draw = draw;
	}

	async get(area: string, signal: AbortSignal): Promise<string> {
		const finished = this.#finished.get(area);
		if (finished !== undefined) return finished;
		const map = await this.#draw(area, signal);
		this.#finished.set(area, map);
		return map;
	}
}
