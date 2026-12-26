// Sound: remembers when the sign appeared and works out from the clock how long it has to stay. There is no state for "half a second is over" that could be wrong
export interface Sign {
	show(): void;
	hide(): void;
}
/** Set of open loads, and one look at the clock whenever something may have changed. */
export class CalmSpinner {
	readonly #sign: Sign;
	readonly #open = new Set<Promise<unknown>>();
	#shownAt: number | undefined;
	constructor(sign: Sign) {
		this.#sign = sign;
	}
	watch<T>(load: Promise<T>): Promise<T> {
		const key = load.then(
			() => {},
			() => {},
		);
		this.#open.add(key);
		setTimeout(() => {
			if (this.#open.has(key) && this.#shownAt === undefined) {
				this.#shownAt = Date.now();
				this.#sign.show();
			}
		}, 300);
		void key.then(() => {
			this.#open.delete(key);
			this.#look();
		});
		return load;
	}
	#look(): void {
		if (this.#shownAt === undefined || this.#open.size > 0) return;
		const left = this.#shownAt + 500 - Date.now();
		if (left > 0) setTimeout(() => this.#look(), left);
		else {
			this.#shownAt = undefined;
			this.#sign.hide();
		}
	}
}
