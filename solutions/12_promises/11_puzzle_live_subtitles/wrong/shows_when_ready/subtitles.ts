// Wrong: each line appears when its own answer arrives, so a quick one overtakes
// Caught by: the lines stand in the order of the sentences
export type Translate = (sentence: string) => Promise<string>;

export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	readonly #all: Promise<void>[] = [];

	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}

	say(sentence: string): void {
		this.#all.push(
			this.#translate(sentence)
				.catch(() => sentence)
				.then((line) => this.#show(line)),
		);
	}

	async end(): Promise<void> {
		await Promise.all(this.#all);
	}
}
