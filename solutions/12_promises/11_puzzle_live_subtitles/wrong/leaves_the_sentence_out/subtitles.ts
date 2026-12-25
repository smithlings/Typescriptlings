// Wrong: a sentence without a translation is missing on the screen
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
		const line = this.#translate(sentence).catch(() => undefined);
		this.#shown = this.#shown.then(async () => {
			const text = await line;
			if (text !== undefined) this.#show(text);
		});
	}

	end(): Promise<void> {
		return this.#shown;
	}
}
