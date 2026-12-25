// Sound: keeps the open loads in a Set and waits for them with await, so one method tells the life of the sign from top to bottom
export interface Sign {
	show(): void;
	hide(): void;
}
const wait = (ms: number) => new Promise<"late">((resolve) => setTimeout(resolve, ms, "late"));
export class CalmSpinner {
	readonly #sign: Sign;
	readonly #open = new Set<Promise<void>>();
	#shown = false;
	constructor(sign: Sign) {
		this.#sign = sign;
	}
	async watch<T>(load: Promise<T>): Promise<T> {
		const over: Promise<void> = load
			.then(
				() => {},
				() => {},
			)
			.then(() => {
				this.#open.delete(over);
			});
		this.#open.add(over);
		void this.#follow(over);
		return await load;
	}
	async #follow(over: Promise<void>): Promise<void> {
		if ((await Promise.race([over, wait(300)])) !== "late" || this.#shown) return;
		this.#shown = true;
		this.#sign.show();
		await wait(500);
		while (this.#open.size > 0) await Promise.all(this.#open);
		this.#shown = false;
		this.#sign.hide();
	}
}
