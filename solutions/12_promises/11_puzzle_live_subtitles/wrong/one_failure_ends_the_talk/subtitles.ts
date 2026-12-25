// Wrong: after one failure the chain is rejected, and no later line is shown
// Caught by: a sentence that cannot be translated appears as it was spoken
export type Translate = (sentence: string) => Promise<string>;

export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	#shown: Promise<void> = Promise.resolve();

	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}

	say(sentence: string): void {
		const line = this.#translate(sentence);
		line.catch(() => {});
		this.#shown = this.#shown.then(async () => this.#show(await line));
		this.#shown.catch(() => this.#show(sentence));
	}

	end(): Promise<void> {
		return this.#shown;
	}
}
