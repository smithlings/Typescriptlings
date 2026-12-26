// Wrong: takes the spaces away when it shows a sentence as it was spoken
// Caught by: a sentence that cannot be translated appears as it was spoken
export type Translate = (sentence: string) => Promise<string>;
export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}
	#last: Promise<void> = Promise.resolve();
	say(sentence: string): void {
		const line = this.#translate(sentence).catch(() => sentence.trim());
		this.#last = this.#last.then(async () => this.#show(await line));
	}
	end(): Promise<void> { return this.#last; }
}
