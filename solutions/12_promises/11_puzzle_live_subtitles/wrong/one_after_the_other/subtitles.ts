// Wrong: asks for a sentence only when the line before it is on the screen
// Caught by: every sentence is sent to the service at once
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
		this.#shown = this.#shown.then(async () => this.#show(await this.#translate(sentence).catch(() => sentence)));
	}

	end(): Promise<void> {
		return this.#shown;
	}
}
