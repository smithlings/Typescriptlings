// Wrong: the order is right, and the hall reads the first line when the talk is over
// Caught by: a line does not wait for the sentences after it
export type Translate = (sentence: string) => Promise<string>;

export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	readonly #lines: Promise<string>[] = [];

	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}

	say(sentence: string): void {
		this.#lines.push(this.#translate(sentence).catch(() => sentence));
	}

	async end(): Promise<void> {
		for (const line of await Promise.all(this.#lines)) this.#show(line);
	}
}
