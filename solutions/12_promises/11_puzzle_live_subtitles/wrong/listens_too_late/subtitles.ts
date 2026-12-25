// Wrong: the catch begins to listen when the earlier lines are shown, and a failure before that ends the process
// Caught by: a failure while an earlier sentence is still on its way keeps its place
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
		this.#shown = this.#shown.then(async () => {
			try {
				this.#show(await line);
			} catch {
				this.#show(sentence);
			}
		});
	}

	end(): Promise<void> {
		return this.#shown;
	}
}
