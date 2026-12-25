// Sound: one loop shows the lines and starts again when somebody speaks, so all showing happens in a single place
export type Translate = (sentence: string) => Promise<string>;

export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	readonly #lines: Promise<string>[] = [];
	#loop: Promise<void> | undefined;

	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}

	say(sentence: string): void {
		this.#lines.push(this.#translate(sentence).catch(() => sentence));
		this.#loop ??= this.#run();
	}

	async end(): Promise<void> {
		await this.#loop;
	}

	async #run(): Promise<void> {
		for (let line = this.#lines.shift(); line !== undefined; line = this.#lines.shift()) this.#show(await line);
		this.#loop = undefined;
	}
}
