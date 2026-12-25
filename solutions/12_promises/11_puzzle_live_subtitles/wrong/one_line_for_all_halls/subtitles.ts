// Wrong: the chain belongs to the module, so a slow sentence in one hall stops the others
// Caught by: the halls do not wait for each other
export type Translate = (sentence: string) => Promise<string>;

let shown: Promise<void> = Promise.resolve();

export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;

	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}

	say(sentence: string): void {
		const line = this.#translate(sentence).catch(() => sentence);
		shown = shown.then(async () => this.#show(await line));
	}

	end(): Promise<void> {
		return shown;
	}
}
