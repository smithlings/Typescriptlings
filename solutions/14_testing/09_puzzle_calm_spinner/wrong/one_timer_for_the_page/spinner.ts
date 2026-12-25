// Wrong: two short loads in a row count as one long one
// Caught by: short loads that overlap or follow each other never show the sign
/** The word "Loading" on the page. */
export interface Sign {
	show(): void;
	hide(): void;
}

export class CalmSpinner {
	readonly #sign: Sign;
	/** How many loads are not over yet. */
	#open = 0;
	#slow: ReturnType<typeof setTimeout> | undefined;
	/** "new" is a sign that has been there for less than 500 ms. */
	#state: "hidden" | "new" | "read" = "hidden";

	constructor(sign: Sign) {
		this.#sign = sign;
	}

	async watch<T>(load: Promise<T>): Promise<T> {
		if (this.#open++ === 0) this.#slow = setTimeout(() => this.#show(), 300);
		try {
			return await load;
		} finally {
			this.#open--;
			if (this.#open === 0) clearTimeout(this.#slow);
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
