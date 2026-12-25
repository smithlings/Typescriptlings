// Sound: a list with one place for each sentence and no chain of promises, so you can look at any time how far the hall is behind
export type Translate = (sentence: string) => Promise<string>;

export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	/** One place for each sentence that is not on the screen yet. */
	readonly #places: { line?: string }[] = [];
	readonly #ends: (() => void)[] = [];

	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}

	say(sentence: string): void {
		const place: { line?: string } = {};
		this.#places.push(place);
		const fill = (line: string): void => {
			place.line = line;
			this.#flush();
		};
		this.#translate(sentence).then(fill, () => fill(sentence));
	}

	end(): Promise<void> {
		return new Promise((resolve) => {
			this.#ends.push(resolve);
			this.#flush();
		});
	}

	#flush(): void {
		while (this.#places[0]?.line !== undefined) this.#show(this.#places.shift()?.line ?? "");
		if (this.#places.length === 0) for (const end of this.#ends.splice(0)) end();
	}
}
