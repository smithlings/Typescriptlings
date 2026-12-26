// Wrong: shows the first failed sentence as it was spoken, and an empty line for every other one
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
	#failures = 0;
	say(sentence: string): void {
		const line = this.#translate(sentence).catch(() => (this.#failures++ === 0 ? sentence : ""));
		this.#last = this.#last.then(async () => this.#show(await line));
	}
	end(): Promise<void> { return this.#last; }
}
