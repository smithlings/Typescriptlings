// Wrong: takes an empty translation for a missing one
// Caught by: an empty translation is a line too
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
		const line = this.#translate(sentence).catch(() => "");
		this.#shown = this.#shown.then(async () => this.#show((await line) || sentence));
	}

	end(): Promise<void> {
		return this.#shown;
	}
}
