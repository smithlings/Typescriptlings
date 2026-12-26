// Wrong: end waits for the last translation, and earlier ones are still on their way
// Caught by: end resolves when the last line is on the screen, and not before
export type Translate = (sentence: string) => Promise<string>;

export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	#shown: Promise<void> = Promise.resolve();

	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}

	#last: Promise<unknown> = Promise.resolve();
	say(sentence: string): void {
		const line = this.#translate(sentence).catch(() => sentence);
		this.#last = line;
		this.#shown = this.#shown.then(async () => this.#show(await line));
	}

	async end(): Promise<void> {
		await this.#last;
	}
}
