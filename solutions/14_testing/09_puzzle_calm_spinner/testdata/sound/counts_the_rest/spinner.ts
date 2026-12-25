// Sound: gives each load a Symbol and a timer of 301 ms, so a load of 300 ms exactly never shows the sign. The end is counted from the clock and starts no timer when the half second is over already
/** The word "Loading" on the page. */
export interface Sign {
	show(): void;
	hide(): void;
}

export class CalmSpinner {
	readonly #sign: Sign;
	readonly #open = new Set<symbol>();
	#shownAt: number | undefined;
	#hideTimer: ReturnType<typeof setTimeout> | undefined;
	constructor(sign: Sign) {
		this.#sign = sign;
	}
	watch<T>(load: Promise<T>): Promise<T> {
		const id = Symbol();
		this.#open.add(id);
		const timer = setTimeout(() => this.#show(), 301);
		const done = () => {
			clearTimeout(timer);
			this.#open.delete(id);
			this.#calm();
		};
		load.then(done, done);
		return load;
	}
	#show(): void {
		if (this.#shownAt === undefined) {
			this.#shownAt = Date.now();
			this.#sign.show();
		}
	}
	#calm(): void {
		clearTimeout(this.#hideTimer);
		if (this.#shownAt === undefined || this.#open.size > 0) return;
		const rest = this.#shownAt + 500 - Date.now();
		if (rest > 0) {
			this.#hideTimer = setTimeout(() => this.#calm(), rest);
			return;
		}
		this.#shownAt = undefined;
		this.#sign.hide();
	}
}
