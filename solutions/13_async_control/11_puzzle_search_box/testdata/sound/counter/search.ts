// Sound: numbers the requests, and only the newest number may show something. It stays right without any AbortController, which is here only to save work for the server
export interface Seed {
	name: string;
	packets: number;
}
export type Ask = (text: string, signal: AbortSignal) => Promise<Seed[]>;
export type View = { state: "empty" } | { state: "found"; text: string; seeds: Seed[] } | { state: "failed"; text: string; error: unknown };
export class SearchBox {
	readonly #ask: Ask;
	readonly #show: (view: View) => void;
	#n = 0;
	#stop: (() => void) | undefined;
	#open = true;
	constructor(ask: Ask, show: (view: View) => void) {
		this.#ask = ask;
		this.#show = show;
	}
	type(text: string): void {
		if (!this.#open) return;
		const n = ++this.#n;
		this.#stop?.();
		if (text === "") {
			this.#show({ state: "empty" });
			return;
		}
		const c = new AbortController();
		this.#stop = () => c.abort(new Error("superseded"));
		const put = (view: View): void => {
			if (n === this.#n) this.#show(view);
		};
		this.#ask(text, c.signal).then(
			(seeds) => put({ state: "found", text, seeds }),
			(error: unknown) => put({ state: "failed", text, error }),
		);
	}
	close(): void {
		this.#open = false;
		this.#n++;
		this.#stop?.();
	}
}
