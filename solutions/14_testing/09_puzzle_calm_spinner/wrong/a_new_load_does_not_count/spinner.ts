// Wrong: the half second is over, and the sign goes although a short load is still open
// Caught by: a load that starts while the sign is there keeps it, however short the load is
/** The word "Loading" on the page. */
export interface Sign {
	show(): void;
	hide(): void;
}

export class CalmSpinner {
	readonly #sign: Sign;
	/** How many loads are not over yet. */
	#open = 0;
	/** "new" is a sign that has been there for less than 500 ms. */
	#state: "hidden" | "new" | "read" = "hidden";

	constructor(sign: Sign) {
		this.#sign = sign;
	}

	async watch<T>(load: Promise<T>): Promise<T> {
		let counted = false;
		const slow = setTimeout(() => {
			counted = true;
			this.#open++;
			this.#show();
		}, 300);
		try {
			return await load;
		} finally {
			clearTimeout(slow);
			if (counted) this.#open--;
			this.#hideIfOver();
		}
	}

	#show(): void {
		if (this.#state !== "hidden") return;
		this.#state = "new";
		this.#sign.show();
		setTimeout(() => {
			this.#state = "read";
			this.#hideIfOver();
		}, 500);
	}

	/** Called when a load is over and when the half second is over. The later of the two hides the sign. */
	#hideIfOver(): void {
		if (this.#open > 0 || this.#state !== "read") return;
		this.#state = "hidden";
		this.#sign.hide();
	}
}
