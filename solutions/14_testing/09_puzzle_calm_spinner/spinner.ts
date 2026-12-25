// The seat plan of a theatre shows "Loading" while it waits for the server. Most
// answers are quick, so the word flashes up and is gone before anyone can read it. The
// theatre wants:
//
// "Show it only if something takes longer than 300 ms. And once it is there, leave it
// for at least half a second."
//
// The page loads several things, sometimes at the same time, and there is only one sign.
//
// Done when: `CalmSpinner` keeps the sign calm, and `watch` gives back what the load gives.
// - A load that takes longer than 300 ms shows the sign when its 300 ms are over. Shorter
//   ones never show it, also when several of them follow each other or overlap. What a load of
//   300 ms exactly does is up to you.
// - A sign that is shown stays for at least 500 ms, and for as long as any load is open.
//   Then it goes. It is never shown twice without a `hide` between, or hidden twice.
// - The answer of a load, or its error, reaches the caller at once. It never waits for the sign.
//
// The tests move `setTimeout` and `Date` by hand, so take your time from those. A timer of 0 ms
// takes 1 ms, so the sign may come and go up to 2 ms later than the numbers say, but never earlier.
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
		this.#open++;
		const slow = setTimeout(() => this.#show(), 300);
		try {
			return await load;
		} finally {
			clearTimeout(slow);
			this.#open--;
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
