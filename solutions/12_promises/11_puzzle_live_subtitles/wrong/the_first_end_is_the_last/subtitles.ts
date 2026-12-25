// Wrong: keeps the promise of the first end, so a sentence after it is forgotten
// Caught by: a sentence after the end has an end of its own
export type Translate = (sentence: string) => Promise<string>;
export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}
	#last: Promise<void> = Promise.resolve();
	#ended: Promise<void> | undefined;
	say(sentence: string): void {
		const line = this.#translate(sentence).catch(() => sentence);
		this.#last = this.#last.then(async () => this.#show(await line));
	}
	end(): Promise<void> { return (this.#ended ??= this.#last); }
}
